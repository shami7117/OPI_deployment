// types/next-auth.d.ts
import { DefaultSession, DefaultUser } from "next-auth";
import { JWT, DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      companyId: string;
      status: string;
    } & DefaultSession["MANAGER"];
    company: {
      id: string;
      name: string;
      slug: string;
      status: string;
    };
  }

  interface User extends DefaultUser {
    role?: string;
    companyId?: string;
    status?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    uid?: string;
    role?: string;
    companyId?: string;
    userStatus?: string;
    companyStatus?: string;
    companySlug?: string;
    companyName?: string;
  }
}