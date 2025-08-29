import prisma from "@/lib/prisma";
import type { EntityStatus, Role } from "@prisma/client";

export const isSuper = (role?: Role | null) => role === "ADMIN" || role === "OWNER";

export function canUserWriteGlobally(params: {
  userStatus: EntityStatus;
  companyStatus: EntityStatus;
  role?: Role | null;
}) {
  if (isSuper(params.role)) return true;
  return params.userStatus === "ACTIVE" && params.companyStatus === "ACTIVE";
}

export function canWriteInProject(params: {
  role?: Role | null;
  userStatus: EntityStatus;
  companyStatus: EntityStatus;
  projectStatus: EntityStatus;
}) {
  if (isSuper(params.role)) return true;
  return (
    params.userStatus === "ACTIVE" &&
    params.companyStatus === "ACTIVE" &&
    params.projectStatus === "ACTIVE"
  );
}

export function canWriteInStream(params: {
  role?: Role | null;
  userStatus: EntityStatus;
  companyStatus: EntityStatus;
  projectStatus: EntityStatus;
  streamStatus: EntityStatus;
}) {
  if (isSuper(params.role)) return true;
  return (
    params.userStatus === "ACTIVE" &&
    params.companyStatus === "ACTIVE" &&
    params.projectStatus === "ACTIVE" &&
    params.streamStatus === "ACTIVE"
  );
}

export async function recomputeUserStatus(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      company: { select: { status: true, id: true } },
    },
  });
  if (!user) return null;

  const companyStatus = user.company.status as EntityStatus;

  // Super users remain active to operate even when company is NON_ACTIVE.
  if (isSuper(user.role)) {
    if (user.status !== "ACTIVE") await prisma.user.update({ where: { id: user.id }, data: { status: "ACTIVE" } });
    return "ACTIVE";
  }

  if (companyStatus === "NON_ACTIVE") {
    if (user.status !== "NON_ACTIVE") await prisma.user.update({ where: { id: user.id }, data: { status: "NON_ACTIVE" } });
    return "NON_ACTIVE";
  }

  // Collect memberships and managements
  const memberStreams = await prisma.streamMember.findMany({
    where: { userId },
    select: {
      stream: { select: { status: true, project: { select: { status: true } }, company: { select: { status: true } } } }
    }
  });
  const manageStreams = await prisma.stream.findMany({
    where: { managerId: userId },
    select: { status: true, project: { select: { status: true } }, company: { select: { status: true } } }
  });
  const manageProjects = await prisma.project.findMany({
    where: { managerId: userId },
    select: { status: true, company: { select: { status: true } } }
  });

  let hasActive = false;
  let hasPaused = false;

  const consider = (company: EntityStatus, project?: EntityStatus, stream?: EntityStatus) => {
    if (company !== "ACTIVE") return;
    const s = [project, stream].filter(Boolean) as EntityStatus[];
    if (s.includes("ACTIVE")) hasActive = true;
    else if (s.length === 0 || s.every(x => x === "PAUSED")) hasPaused = true;
  };

  for (const m of memberStreams) consider(m.stream.company.status, m.stream.project.status, m.stream.status);
  for (const s of manageStreams) consider(s.company.status, s.project.status, s.status);
  for (const p of manageProjects) consider(p.company.status, p.status);

  const next: EntityStatus = hasActive ? "ACTIVE" : hasPaused ? "PAUSED" : "NON_ACTIVE";
  if (user.status !== next) await prisma.user.update({ where: { id: user.id }, data: { status: next } });
  return next;
}
