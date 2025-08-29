"use client"

import * as React from "react"
import { signIn } from "next-auth/react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Icons } from "../icons"
import { useSearchParams } from "next/navigation"
import { toast } from "sonner"

interface SignInFormProps extends React.HTMLAttributes<HTMLDivElement> {}

export function SignInForm({ className, ...props }: SignInFormProps) {
  const [isLoading, setIsLoading] = React.useState<boolean>(false)
  const searchParams = useSearchParams()
  const error = searchParams.get("error")

  React.useEffect(() => {
    if (error) {
      switch (error) {
        case "OAuthSignin":
          toast.error("Error with OAuth sign-in")
          break
        case "OAuthCallback":
          toast.error("Error in OAuth callback")
          break
        case "OAuthCreateAccount":
          toast.error("Could not create OAuth account")
          break
        case "EmailCreateAccount":
          toast.error("Could not create account with that email")
          break
        case "Callback":
          toast.error("Error in callback")
          break
        case "OAuthAccountNotLinked":
          toast.error("Account not linked. Please contact your administrator.")
          break
        case "AccountInactive":
          toast.error("Your account is inactive. Please contact your administrator.")
          break
        default:
          toast.error("An error occurred during sign-in")
      }
    }
  }, [error])

  async function handleGoogleSignIn() {
    setIsLoading(true)
    try {
      await signIn("google", {
        callbackUrl: "/admin-dashboard",
      })
    } catch (error) {
      toast.error("Failed to sign in with Google")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={cn("grid gap-6", className)} {...props}>
      <Button
        variant="outline"
        type="button"
        disabled={isLoading}
        onClick={handleGoogleSignIn}
      >
        {isLoading ? (
          <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Icons.google className="mr-2 h-4 w-4" />
        )}{" "}
        Continue with Google
      </Button>
    </div>
  )
}