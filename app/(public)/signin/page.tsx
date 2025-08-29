import { SignInPage } from "@/components/signin-page";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

interface SignInPageProps {
  searchParams: Promise<{
    callbackUrl?: string;
    error?: string;
  }>;
}

export default async function SignIn({ searchParams }: SignInPageProps) {
  const session = await getServerSession(authOptions);
  const params = await searchParams; // Await searchParams
  
  // Redirect if already signed in
  if (session) {
    redirect(params.callbackUrl || "/dashboard");
  }

  return (
    <SignInPage 
      callbackUrl={params.callbackUrl} 
      error={params.error}
    />
  );
}