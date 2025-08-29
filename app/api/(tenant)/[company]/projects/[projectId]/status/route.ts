import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getRequestContext } from "@/lib/context";
import { isSuper } from "@/lib/status";
import { recomputeUsersForProject } from "@/lib/status-batch";

export async function PATCH(req: Request, { params }: { params: Promise<{ company: string; projectId: string }> }) {
  const resolvedParams = await params;
  const { user, company } = await getRequestContext({ company: resolvedParams.company });
  if (!user || !company) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const project = await prisma.project.findUnique({ where: { id: resolvedParams.projectId } });
  if (!project || project.companyId !== company.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!(isSuper(user.role) || project.managerId === user.id)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { status } = await req.json() as { status: "ACTIVE"|"PAUSED"|"NON_ACTIVE" };
  if (!["ACTIVE","PAUSED","NON_ACTIVE"].includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  await prisma.$transaction(async (tx) => {
    await tx.project.update({ where: { id: project.id }, data: { status } as any });
    await tx.stream.updateMany({ where: { projectId: project.id }, data: { status } as any });
  });

  await recomputeUsersForProject(project.id);
  return NextResponse.json({ ok: true });
}