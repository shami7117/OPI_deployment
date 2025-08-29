import { getServerSession } from "next-auth";
import prisma from "./prisma";
import { validateSlug } from "./tenant";

export async function getRequestContext(params?: { company?: string }) {
  const session = await getServerSession();
  const email = session?.user?.email ?? null;

  const companySlug = params?.company ? validateSlug(params.company) : null;
  const company = companySlug
    ? await prisma.company.findUnique({ where: { slug: companySlug } })
    : null;

  const user = email
    ? await prisma.user.findUnique({
        where: { email },
        select: { id: true, email: true, role: true, companyId: true, status: true },
      })
    : null;

  return { session, user, company };
}
