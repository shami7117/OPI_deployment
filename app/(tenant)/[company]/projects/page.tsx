import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth-utils";

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ company: string }>;
}) {
  // Middleware already handles basic auth
  const authContext = await getAuthContext();

  const where = authContext.isSuper
    ? { companyId: authContext.companyId }
    : {
        companyId: authContext.userCompanyId,
        OR: [
          { managerId: authContext.userId },
          { streams: { some: { managerId: authContext.userId } } },
          { streams: { some: { members: { some: { userId: authContext.userId } } } } },
        ],
      };

  const projects = await prisma.project.findMany({
    where,
    include: {
      _count: { select: { streams: true } },
      company: true,
      manager: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <main>
      <h2 className="text-2xl font-semibold">Projects</h2>
      <ul className="mt-4 space-y-2">
        {projects.map((p) => (
          <li key={p.id} className="border rounded p-3">
            <a className="underline" href={`/${authContext.companySlug}/projects/${p.id}`}>
              {p.name}
            </a>
            <div className="text-sm opacity-70">
              Streams: {p._count.streams} • Manager:{" "}
              {p.manager?.name ?? p.manager?.email}
            </div>
          </li>
        ))}
        {projects.length === 0 && (
          <li className="opacity-60">No projects you can see.</li>
        )}
      </ul>
    </main>
  );
}