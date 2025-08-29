"use client";

import { signIn, getSession } from "next-auth/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Chrome, Building } from "lucide-react";
import { useRouter } from "next/navigation";

interface SignInPageProps {
  callbackUrl?: string;
  error?: string;
}

export function SignInPage({ callbackUrl, error }: SignInPageProps) {
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const router = useRouter();

  const handleSignIn = async (provider: string) => {
    setIsLoading(provider);
    try {
      const result = await signIn(provider, {
        callbackUrl: callbackUrl || "/dashboard",
        redirect: false,
      });

      if (result?.error) {
        console.error("Sign in error:", result.error);
        setIsLoading(null);
        return;
      }

      // Check if sign in was successful and redirect manually
      if (result?.ok) {
        const session = await getSession();
        if (session) {
          router.push(callbackUrl || "/dashboard");
        }
      }
    } catch (error) {
      console.error("Sign in failed:", error);
      setIsLoading(null);
    }
  };

  const getErrorMessage = (error: string) => {

    switch (error) {
      case "OAuthSignin":
        return "Error with OAuth provider. Please try again.";
      case "OAuthCallback":
        return "Error with OAuth callback. Please try again.";
      case "OAuthCreateAccount":
        return "Could not create account. Please contact support.";
      case "EmailCreateAccount":
        return "Could not create account with this email.";
      case "Callback":
        return "Authentication callback error. Please try again.";
      case "OAuthAccountNotLinked":
        return "Account not linked. Please sign in with your original provider.";
      case "EmailSignin":
        return "Check your email for the sign in link.";
      case "CredentialsSignin":
        return "Invalid credentials. Please check your details.";
      case "SessionRequired":
        return "Please sign in to access this page.";
      default:
        return "An error occurred during sign in. Please try again.";
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Choose your preferred sign-in method
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Welcome back</CardTitle>
            <CardDescription>
              Sign in with your Google or Microsoft account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {getErrorMessage(error)}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => handleSignIn("google")}
              disabled={isLoading === "google"}
            >
              {isLoading === "google" ? (
                <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin mr-2" />
              ) : (
                <Chrome className="w-4 h-4 mr-2" />
              )}
              Continue with Google
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">Or</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => handleSignIn("azure-ad")}
              disabled={isLoading === "azure-ad"}
            >
              {isLoading === "azure-ad" ? (
                <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin mr-2" />
              ) : (
                <Building className="w-4 h-4 mr-2" />
              )}
              Continue with Microsoft
            </Button>
          </CardContent>
        </Card>

        <div className="text-center">
          <p className="text-xs text-gray-500">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}