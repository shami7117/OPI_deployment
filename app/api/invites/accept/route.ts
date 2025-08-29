import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  const { token } = (await req.json()) as { token: string };
  if (!token) return NextResponse.json({ error: "Missing token" }, { status: 400 });

  const invite = await prisma.invite.findUnique({
    where: { token },
    include: { company: { select: { id: true, slug: true, name: true } } },
  });

  if (!invite) return NextResponse.json({ error: "Invalid invite" }, { status: 404 });
  if (invite.status === "CANCELED") return NextResponse.json({ error: "Invite canceled" }, { status: 409 });
  if (invite.status === "ACCEPTED") return NextResponse.json({ error: "Invite already used" }, { status: 409 });
  if (invite.expiresAt < new Date()) return NextResponse.json({ error: "Invite expired" }, { status: 410 });

  const existing = await prisma.user.findUnique({ where: { email: invite.email } });
  if (existing && existing.companyId !== invite.companyId) {
    return NextResponse.json({ error: "This email is already used in another company." }, { status: 409 });
  }

  const user =
    existing ??
    (await prisma.user.create({
      data: {
        email: invite.email,
        role: invite.role,
        companyId: invite.companyId,
      },
    }));

  if (invite.streamIds.length > 0) {
    const streams = await prisma.stream.findMany({
      where: { id: { in: invite.streamIds }, companyId: invite.companyId },
      select: { id: true },
    });
    await prisma.streamMember.createMany({
      data: streams.map(s => ({ streamId: s.id, userId: user.id })),
      skipDuplicates: true,
    });
  }

  await prisma.invite.update({
    where: { id: invite.id },
    data: { acceptedAt: new Date(), status: "ACCEPTED" },
  });

  const next = `/${invite.company.slug}/projects`;
  return NextResponse.json({ ok: true, next });
}