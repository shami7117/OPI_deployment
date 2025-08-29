// lib/auth-utils.ts
import { headers } from 'next/headers';
import prisma from './prisma';

export interface AuthContext {
  userId: string;
  userRole: 'ADMIN' | 'OWNER' | 'MANAGER' | 'MEMBER';
  userCompanyId: string | null;
  companyId: string;
  companySlug: string;
  isSuper: boolean;
  isCrossCompanyAccess: boolean; // New field to indicate if user is accessing different company
}

export async function getAuthContext(): Promise<AuthContext> {
  const headersList = await headers();
  
  const userId = headersList.get('x-user-id');
  const userRole = headersList.get('x-user-role') as AuthContext['userRole'];
  const userCompanyId = headersList.get('x-user-company-id') || null;
  const companySlug = headersList.get('x-company-slug');
  const tokenCompanySlug = headersList.get('x-token-company-slug');

  if (!userId || !userRole || !companySlug) {
    throw new Error('Missing authentication context from middleware');
  }

  // Get the actual company being accessed
  const company = await prisma.company.findUnique({
    where: { slug: companySlug },
    select: { id: true, slug: true },
  });

  if (!company) {
    throw new Error(`Company not found: ${companySlug}`);
  }

  const isCrossCompanyAccess = tokenCompanySlug !== companySlug;
  const isSuper = userRole === 'ADMIN' || userRole === 'OWNER';

  // If it's cross-company access, ensure user is super
  if (isCrossCompanyAccess && !isSuper) {
    throw new Error('Unauthorized cross-company access');
  }

  return {
    userId,
    userRole,
    userCompanyId,
    companyId: company.id,
    companySlug: company.slug,
    isSuper,
    isCrossCompanyAccess,
  };
}

// Helper function to check specific resource permissions
export async function checkResourcePermission(
  prisma: any,
  authContext: AuthContext,
  resourceType: 'project' | 'stream',
  resourceId: string
): Promise<boolean> {
  const { userId, isSuper, companyId } = authContext;

  if (isSuper) return true;

  if (resourceType === 'project') {
    // Check if user manages the project or any of its streams, or is a member
    const hasAccess = await prisma.project.count({
      where: {
        id: resourceId,
        companyId,
        OR: [
          { managerId: userId },
          { streams: { some: { managerId: userId } } },
          { streams: { some: { members: { some: { userId } } } } },
        ],
      },
    });
    return hasAccess > 0;
  }

  if (resourceType === 'stream') {
    // Check if user is stream manager, project manager, or stream member
    const stream = await prisma.stream.findFirst({
      where: {
        id: resourceId,
        companyId,
      },
      include: {
        project: true,
        members: true,
      },
    });

    if (!stream) return false;

    return (
      stream.managerId === userId ||
      stream.project.managerId === userId ||
      stream.members.some((member: any) => member.userId === userId)
    );
  }

  return false;
}