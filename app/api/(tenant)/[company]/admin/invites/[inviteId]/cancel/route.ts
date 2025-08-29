// Second API File - Cancel invite route
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getRequestContext } from "@/lib/context";
import { isSuper } from "@/lib/status";

export async function POST(_req: Request, { params }: { params: Promise<{ company: string; inviteId: string }> }) {
  const resolvedParams = await params;
  const { user, company } = await getRequestContext({ company: resolvedParams.company });
  if (!user || !company) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSuper(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const invite = await prisma.invite.findUnique({ where: { id: resolvedParams.inviteId } });
  if (!invite || invite.companyId !== company.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (invite.status !== "PENDING") return NextResponse.json({ error: `Cannot cancel ${invite.status} invite` }, { status: 409 });

  await prisma.invite.update({ where: { id: invite.id }, data: { status: "CANCELED", canceledAt: new Date() } });
  return NextResponse.json({ ok: true });
}