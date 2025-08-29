import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getRequestContext } from "@/lib/context";
import { isSuper } from "@/lib/status";
import { recomputeUsersForCompany } from "@/lib/status-batch";

export async function PATCH(req: Request, { params }: { params: Promise<{ company: string }> }) {
  // Await the params since they're now a Promise
  const resolvedParams = await params;
  
  const { user, company } = await getRequestContext(resolvedParams);
  if (!user || !company) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSuper(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { status } = await req.json() as { status: "ACTIVE"|"PAUSED"|"NON_ACTIVE" };
  if (!["ACTIVE","PAUSED","NON_ACTIVE"].includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  await prisma.$transaction(async (tx) => {
    await tx.company.update({ where: { id: company.id }, data: { status } as any });
    await tx.project.updateMany({ where: { companyId: company.id }, data: { status } as any });
    await tx.stream.updateMany({ where: { companyId: company.id }, data: { status } as any });
  });

  await recomputeUsersForCompany(company.id);
  return NextResponse.json({ ok: true });
}