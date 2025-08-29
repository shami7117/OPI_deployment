import prisma from "@/lib/prisma";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import AzureADProvider from "next-auth/providers/azure-ad";

function domainOf(email: string) {
  return email.split("@")[1]?.toLowerCase() ?? "";
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  
  // Add pages configuration
  pages: {
    signIn: "/signin",
    error: "/signin", // Redirect errors to sign-in page
  },
  
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
      // Ensure we get the profile information
      authorization: {
        params: {
          scope: "openid email profile"
        }
      }
    }),
    AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      tenantId: process.env.AZURE_AD_TENANT_ID!,
    }),
  ],
  
  callbacks: {
    async signIn({ user, account, profile }) {
      console.log("SignIn callback - User:", user);
      console.log("SignIn callback - Account:", account);
      console.log("SignIn callback - Profile:", profile);
      
      if (!user?.email) return false;

      const email = user.email.toLowerCase();
      let dbUser = await prisma.user.findUnique({
        where: { email },
        include: { company: true },
      });

      // If the user doesn't exist, optionally auto-create them
      if (!dbUser && process.env.ALLOW_SELF_SIGNUP === "true") {
        // Domain whitelist (optional but recommended)
        const allowed = (process.env.ALLOWED_SIGNUP_DOMAINS || "")
          .split(",")
          .map((d) => d.trim().toLowerCase())
          .filter(Boolean);

        if (allowed.length && !allowed.includes(domainOf(email))) {
          // Not an allowed domain -> block
          return false;
        }

        const defaultSlug = process.env.DEFAULT_COMPANY_SLUG!;
        const company = await prisma.company.findUnique({
          where: { slug: defaultSlug },
        });
        if (!company) {
          console.error("DEFAULT_COMPANY_SLUG not found:", defaultSlug);
          return false;
        }

        // Create user with name and image from Google/Azure
        dbUser = await prisma.user.create({
          data: {
            email,
            name: user.name || profile?.name || "", // Get name from user or profile
            image: user.image  || profile?.image || "", // Get image from user or profile
            role: (process.env.DEFAULT_ROLE as any) || "EMPLOYEE",
            companyId: company.id,
            status: "ACTIVE",
          },
          include: { company: true },
        });
      } else if (dbUser) {
        // Update existing user with latest name and image from Google/Azure
        await prisma.user.update({
          where: { id: dbUser.id },
          data: {
            name: user.name || profile?.name || dbUser.name,
            image: user.image  || profile?.image || dbUser.image,
          },
        });
      }

      // Still no user? Then block (use invites or seed)
      if (!dbUser) return false;

      // Company NON_ACTIVE blocks non-super users
      const superRole = dbUser.role === "ADMIN" || dbUser.role === "OWNER";
      if (dbUser.company.status === "NON_ACTIVE" && !superRole) return false;

      return true;
    },

    async jwt({ token, user, account, profile, trigger }) {
      console.log("JWT callback - Token:", token);
      console.log("JWT callback - User:", user);
      console.log("JWT callback - Trigger:", trigger);
      
      // On sign in or when updating, fetch fresh user data
      if (user?.email || trigger === "update") {
        const email = user?.email?.toLowerCase() || token.email as string;
        
        if (email) {
          const u = await prisma.user.findUnique({
            where: { email },
            include: {
              company: { select: { id: true, name: true, slug: true, status: true } },
            },
          });
          
          if (u) {
            console.log("Found user in JWT callback:", {
              id: u.id,
              role: u.role,
              companyId: u.companyId,
              companySlug: u.company.slug,
              companyStatus: u.company.status
            });
            
            token.uid = u.id;
            token.role = u.role;
            token.companyId = u.companyId;
            token.userStatus = u.status;
            token.companyStatus = u.company.status;
            token.companySlug = u.company.slug;
            token.companyName = u.company.name;
            // Ensure name and image are in the token
            token.name = u.name || user?.name || token.name;
            token.picture = u.image || user?.image || token.picture;
          } else {
            console.error("No user found for email:", email);
          }
        }
      }
      
      return token;
    },

    async session({ session, token }) {
      console.log("Session callback - Session before:", session);
      console.log("Session callback - Token:", token);
      
      // If we don't have company info in token, fetch it
      if (!token.companyId && session.user?.email) {
        console.log("Missing company info in token, fetching from DB...");
        
        const u = await prisma.user.findUnique({
          where: { email: session.user.email.toLowerCase() },
          include: {
            company: { select: { id: true, name: true, slug: true, status: true } },
          },
        });
        
        if (u) {
          token.uid = u.id;
          token.role = u.role;
          token.companyId = u.companyId;
          token.userStatus = u.status;
          token.companyStatus = u.company.status;
          token.companySlug = u.company.slug;
          token.companyName = u.company.name;
        }
      }
      
      // Send properties to the client
      if (session.user) {
        (session.user as any).id = token.uid;
        (session.user as any).role = token.role;
        (session.user as any).companyId = token.companyId;
        (session.user as any).status = token.userStatus;
        // Ensure name and image are properly set
        session.user.name = token.name as string;
        session.user.image = token.picture as string;
      }
      
      // Always include company info
      (session as any).company = {
        id: token.companyId,
        name: token.companyName,
        slug: token.companySlug,
        status: token.companyStatus,
      };
      
      console.log("Session callback - Final session:", {
        user: {
          id: (session.user as any)?.id,
          role: (session.user as any)?.role,
          email: session.user?.email,
          name: session.user?.name
        },
        company: (session as any).company
      });
      
      return session;
    },

    // Add redirect callback to handle post-sign-in redirects
    async redirect({ url, baseUrl }) {
      console.log("NextAuth redirect callback - url:", url, "baseUrl:", baseUrl);
      
      // If it's a relative URL, construct the full URL
      if (url.startsWith("/")) {
        const fullUrl = `${baseUrl}${url}`;
        console.log("Redirecting to relative URL:", fullUrl);
        return fullUrl;
      }
      
      // If it's an absolute URL that starts with our baseUrl, allow it
      if (url.startsWith(baseUrl)) {
        console.log("Redirecting to absolute URL:", url);
        return url;
      }
      
      // Parse the URL to extract query parameters if it's a callback URL
      try {
        const parsedUrl = new URL(url);
        const callbackUrl = parsedUrl.searchParams.get("callbackUrl");
        
        if (callbackUrl && callbackUrl.startsWith("/")) {
          const finalUrl = `${baseUrl}${callbackUrl}`;
          console.log("Found callbackUrl, redirecting to:", finalUrl);
          return finalUrl;
        }
      } catch (e) {
        console.log("Error parsing URL:", e);
      }
      
      // Default fallback
      console.log("Fallback redirect to baseUrl");
      return baseUrl;
    },
  },
};