// app/(tenant)/[company]/projects/[projectId]/page.tsx
import prisma from "@/lib/prisma";
import { getAuthContext, checkResourcePermission } from "@/lib/auth-utils";
import { notFound } from "next/navigation";
import StatusChip from "@/components/StatusChip";
import StatusToggle from "@/components/StatusToggle.client";

export default async function ProjectDetail({
  params,
}: {
  params: Promise<{ company: string; projectId: string }>;
}) {
  const { projectId } = await params;
  const authContext = await getAuthContext();

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      company: { select: { id: true, name: true, slug: true, status: true } },
      manager: true,
      streams: {
        include: { manager: true, _count: { select: { members: true } } },
      },
    },
  });

  if (!project || project.companyId !== authContext.companyId) {
    return notFound();
  }

  // Check if user has permission to view this project
  if (!authContext.isSuper) {
    const hasPermission = await checkResourcePermission(
      prisma,
      authContext,
      'project',
      projectId
    );
    if (!hasPermission) return notFound();
  }

  const canChange = authContext.isSuper || project.managerId === authContext.userId;

  return (
    <article className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{project.name}</h1>
          <div className="opacity-70 text-sm">
            Company: {project.company.name}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusChip value={project.status as any} />
          <StatusToggle
            companySlug={authContext.companySlug}
            resource="project"
            resourceId={project.id}
            currentStatus={project.status as any}
            canChange={canChange}
            companyStatus={project.company.status as any}
          />
        </div>
      </div>

      <h3 className="font-medium mt-4">Streams</h3>
      <ul className="mt-2 space-y-2">
        {project.streams.map((s) => (
          <li key={s.id} className="border rounded p-3">
            <a className="underline" href={`/${authContext.companySlug}/streams/${s.id}`}>
              {s.name}
            </a>
            <div className="text-sm opacity-70">
              Manager: {s.manager?.name ?? s.manager?.email}
            </div>
          </li>
        ))}
        {project.streams.length === 0 && (
          <li className="opacity-60">No streams yet.</li>
        )}
      </ul>
    </article>
  );
}
