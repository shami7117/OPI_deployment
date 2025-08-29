import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth-utils";
import InvitesManager from "./manager.client";

export default async function InvitesAdmin({
  params,
}: {
  params: Promise<{ company: string }>;
}) {
  // Middleware already handles auth and admin role check
  const authContext = await getAuthContext();

  const [invites, streams] = await Promise.all([
    prisma.invite.findMany({
      where: { companyId: authContext.companyId },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    prisma.stream.findMany({
      where: { companyId: authContext.companyId },
      select: { id: true, name: true, projectId: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const company = await prisma.company.findUnique({
    where: { id: authContext.companyId },
    select: { name: true, slug: true },
  });

  return (
    <main className="p-6 space-y-6">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-xl font-semibold">Invites — {company?.name}</h1>
        <a
          className="text-sm underline opacity-70"
          href={`/${authContext.companySlug}/projects`}
        >
          ← Back to Projects
        </a>
      </div>
      <InvitesManager
        companySlug={authContext.companySlug}
        initialInvites={invites as any}
        initialStreams={streams as any}
      />
    </main>
  );
}