import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getRequestContext } from "@/lib/context";
import { isSuper } from "@/lib/status";
import { recomputeUsersForStream } from "@/lib/status-batch";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ company: string; streamId: string }> }
) {
  const resolvedParams = await params;
  const { user, company } = await getRequestContext({ company: resolvedParams.company });
  
  if (!user || !company) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const stream = await prisma.stream.findUnique({ 
    where: { id: resolvedParams.streamId }, 
    include: { project: true } 
  });
  
  if (!stream || stream.companyId !== company.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  
  if (!(isSuper(user.role) || stream.managerId === user.id || stream.project.managerId === user.id)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { status } = await req.json() as { status: "ACTIVE" | "PAUSED" | "NON_ACTIVE" };
  
  if (!["ACTIVE", "PAUSED", "NON_ACTIVE"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  await prisma.stream.update({ 
    where: { id: stream.id }, 
    data: { status } 
  });
  
  await recomputeUsersForStream(stream.id);
  
  return NextResponse.json({ ok: true });
}