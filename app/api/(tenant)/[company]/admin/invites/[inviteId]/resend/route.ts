// Third API File - Resend invite route
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getRequestContext } from "@/lib/context";
import { isSuper } from "@/lib/status";
import crypto from "node:crypto";
import { sendInviteEmail } from "@/lib/email";

export async function POST(_req: Request, { params }: { params: Promise<{ company: string; inviteId: string }> }) {
  const resolvedParams = await params;
  const { user, company } = await getRequestContext({ company: resolvedParams.company });
  if (!user || !company) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSuper(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const invite = await prisma.invite.findUnique({
    where: { id: resolvedParams.inviteId },
    include: { company: { select: { slug: true, name: true } } },
  });
  if (!invite || invite.companyId !== company.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (invite.status !== "PENDING") return NextResponse.json({ error: `Cannot resend ${invite.status} invite` }, { status: 409 });

  const token = crypto.randomBytes(24).toString("hex");
  const hours = Number(process.env.INVITE_EXPIRY_HOURS ?? 72);
  const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);

  const updated = await prisma.invite.update({
    where: { id: invite.id },
    data: { token, expiresAt, sentCount: { increment: 1 }, lastSentAt: new Date() },
  });

  await sendInviteEmail({
    to: invite.email,
    token,
    companySlug: invite.company.slug,
    companyName: invite.company.name,
  });

  return NextResponse.json({ ok: true, expiresAt: updated.expiresAt });
}