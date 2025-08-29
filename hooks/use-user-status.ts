// File: hooks/use-user-status.ts
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

export function useUserStatus() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const updateStatus = async (userId: string, status: "ACTIVE" | "NON_ACTIVE") => {
    if (!userId) return false
    
    try {
      setIsLoading(true)
      
      const response = await fetch(`/api/users/${userId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to update status")
      }

      const data = await response.json()
      
      toast({
        title: "Status Updated",
        description: data.message,
      })
      
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update status"
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
      return false
    } finally {
      setIsLoading(false)
    }
  }

  return {
    updateStatus,
    isLoading
  }
}
