// app/(tenant)/[company]/streams/[streamId]/page.tsx
import prisma from "@/lib/prisma";
import { getAuthContext, checkResourcePermission } from "@/lib/auth-utils";
import { notFound } from "next/navigation";
import StatusChip from "@/components/StatusChip";
import StatusToggle from "@/components/StatusToggle.client";

export default async function StreamDetail({
  params,
}: {
  params: Promise<{ company: string; streamId: string }>;
}) {
  const { streamId } = await params;
  const authContext = await getAuthContext();

  const stream = await prisma.stream.findUnique({
    where: { id: streamId },
    include: {
      project: {
        select: { id: true, name: true, managerId: true, status: true },
      },
      company: { select: { id: true, slug: true, status: true } },
      manager: true,
      members: { include: { user: true } },
    },
  });

  if (!stream || stream.companyId !== authContext.companyId) {
    return notFound();
  }

  // Check if user has permission to view this stream
  if (!authContext.isSuper) {
    const hasPermission = await checkResourcePermission(
      prisma,
      authContext,
      'stream',
      streamId
    );
    if (!hasPermission) return notFound();
  }

  const canChange =
    authContext.isSuper ||
    stream.managerId === authContext.userId ||
    stream.project.managerId === authContext.userId;

  return (
    <article className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{stream.name}</h1>
          <div className="opacity-70 text-sm">
            Project: {stream.project.name}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusChip value={stream.status as any} />
          <StatusToggle
            companySlug={authContext.companySlug}
            resource="stream"
            resourceId={stream.id}
            currentStatus={stream.status as any}
            canChange={canChange}
            companyStatus={stream.company.status as any}
          />
        </div>
      </div>

      <p>Manager: {stream.manager?.name ?? stream.manager?.email}</p>

      <h3 className="font-medium mt-4">Members</h3>
      <ul className="list-disc pl-6">
        {stream.members.map((m) => (
          <li key={m.userId}>{m.user.name ?? m.user.email}</li>
        ))}
        {stream.members.length === 0 && (
          <li className="opacity-60">No members.</li>
        )}
      </ul>
    </article>
  );
}