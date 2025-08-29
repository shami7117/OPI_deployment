import prisma from "@/lib/prisma";
import { recomputeUserStatus } from "./status";

export async function recomputeUsersForCompany(companyId: string) {
  const users = await prisma.user.findMany({ where: { companyId }, select: { id: true } });
  await Promise.all(users.map(u => recomputeUserStatus(u.id)));
}

export async function recomputeUsersForProject(projectId: string) {
  const [project, streamManagers, members] = await Promise.all([
    prisma.project.findUnique({ where: { id: projectId }, select: { managerId: true } }),
    prisma.stream.findMany({ where: { projectId }, select: { managerId: true }, distinct: ["managerId"] }),
    prisma.streamMember.findMany({ where: { stream: { projectId } }, select: { userId: true }, distinct: ["userId"] }),
  ]);
  const ids = new Set<string>();
  if (project?.managerId) ids.add(project.managerId);
  streamManagers.forEach(s => ids.add(s.managerId));
  members.forEach(m => ids.add(m.userId));
  await Promise.all([...ids].map(id => recomputeUserStatus(id)));
}

export async function recomputeUsersForStream(streamId: string) {
  const [stream, members] = await Promise.all([
    prisma.stream.findUnique({ where: { id: streamId }, select: { managerId: true } }),
    prisma.streamMember.findMany({ where: { streamId }, select: { userId: true }, distinct: ["userId"] }),
  ]);
  const ids = new Set<string>();
  if (stream?.managerId) ids.add(stream.managerId);
  members.forEach(m => ids.add(m.userId));
  await Promise.all([...ids].map(id => recomputeUserStatus(id)));
}
