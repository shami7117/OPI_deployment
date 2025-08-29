// File: hooks/use-user-tags.ts
import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"

interface UserTag {
  id: string
  name: string
  userId: string
  createdAt: string
}

export function useUserTags(userId: string) {
  const [tags, setTags] = useState<UserTag[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [addingTag, setAddingTag] = useState(false)
  const [removingTag, setRemovingTag] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const fetchTags = async () => {
    if (!userId) return
    
    try {
      setIsLoading(true)
      setError(null)
      
      const response = await fetch(`/api/users/${userId}/tags`)
      if (!response.ok) {
        throw new Error("Failed to fetch tags")
      }
      
      const data = await response.json()
      setTags(data.tags || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch tags"
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const addTag = async (tagName: string) => {
    if (!userId || !tagName.startsWith("#")) return false
    
    try {
      setAddingTag(true)
      
      const response = await fetch(`/api/users/${userId}/tags`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: tagName }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to add tag")
      }

      setTags(prev => [data.tag, ...prev])
      
      toast({
        title: "Success",
        description: `Tag "${tagName}" added successfully.`,
      })
      
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to add tag"
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
      return false
    } finally {
      setAddingTag(false)
    }
  }

  const removeTag = async (tagName: string) => {
    if (!userId) return false
    
    try {
      setRemovingTag(tagName)
      
      const response = await fetch(`/api/users/${userId}/tags?name=${encodeURIComponent(tagName)}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to remove tag")
      }

      setTags(prev => prev.filter(tag => tag.name !== tagName))
      
      toast({
        title: "Success",
        description: `Tag "${tagName}" removed successfully.`,
      })
      
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to remove tag"
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
      return false
    } finally {
      setRemovingTag(null)
    }
  }

  useEffect(() => {
    fetchTags()
  }, [userId])

  return {
    tags,
    isLoading,
    addingTag,
    removingTag,
    error,
    addTag,
    removeTag,
    refetch: fetchTags
  }
}