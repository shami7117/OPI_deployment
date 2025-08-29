import { useState, useCallback } from 'react'
import { toast } from 'sonner' // Assuming you're using sonner for toasts

export interface PromptWithRelations {
  id: string
  name: string
  content: string
  status: 'active' | 'inactive' | 'paused'
  createdAt: string
  updatedAt: string
  createdBy: {
    id: string
    name: string | null
    email: string
  }
  lastUpdatedBy: {
    id: string
    name: string | null
    email: string
  }
  company: {
    id: string
    name: string
  }
  project?: {
    id: string
    name: string
  } | null
}

export interface CreatePromptData {
  name: string
  content: string
  status?: 'active' | 'inactive' | 'paused'
  projectId?: string
}

export interface UpdatePromptData {
  name: string
  content: string
  status: 'active' | 'inactive' | 'paused'
}

export interface PromptsResponse {
  prompts: PromptWithRelations[]
  pagination: {
    page: number
    limit: number
    totalCount: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export interface FetchPromptsParams {
  page?: number
  limit?: number
  status?: string
  search?: string
}

export function usePrompts() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPrompts = useCallback(async (params?: FetchPromptsParams): Promise<PromptsResponse | null> => {
    try {
      setLoading(true)
      setError(null)

      const searchParams = new URLSearchParams()
      if (params?.page) searchParams.set('page', params.page.toString())
      if (params?.limit) searchParams.set('limit', params.limit.toString())
      if (params?.status && params.status !== 'all') searchParams.set('status', params.status)
      if (params?.search && params.search.trim()) searchParams.set('search', params.search.trim())

      const url = `/api/prompts${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      toast.error(`Failed to fetch prompts: ${errorMessage}`)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchPrompt = useCallback(async (id: string): Promise<PromptWithRelations | null> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/prompts/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      return data.prompt
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      toast.error(`Failed to fetch prompt: ${errorMessage}`)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const createPrompt = useCallback(async (promptData: CreatePromptData): Promise<PromptWithRelations | null> => {
    try {
      setLoading(true)
      setError(null)

      // Validate required fields on client side
      if (!promptData.name?.trim()) {
        throw new Error('Prompt name is required')
      }

      if (!promptData.content?.trim()) {
        throw new Error('Prompt content is required')
      }

      if (promptData.name.trim().length < 3) {
        throw new Error('Prompt name must be at least 3 characters long')
      }

      if (promptData.content.trim().length < 10) {
        throw new Error('Prompt content must be at least 10 characters long')
      }

      const response = await fetch('/api/prompts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: promptData.name.trim(),
          content: promptData.content.trim(),
          status: promptData.status || 'active',
          projectId: promptData.projectId || null
        }),
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      toast.success('Prompt created successfully')
      return data.prompt
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      toast.error(`Failed to create prompt: ${errorMessage}`)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const updatePrompt = useCallback(async (id: string, promptData: UpdatePromptData): Promise<PromptWithRelations | null> => {
    try {
      setLoading(true)
      setError(null)

      // Validate required fields on client side
      if (!promptData.name?.trim()) {
        throw new Error('Prompt name is required')
      }

      if (!promptData.content?.trim()) {
        throw new Error('Prompt content is required')
      }

      if (promptData.name.trim().length < 3) {
        throw new Error('Prompt name must be at least 3 characters long')
      }

      if (promptData.content.trim().length < 10) {
        throw new Error('Prompt content must be at least 10 characters long')
      }

      const response = await fetch(`/api/prompts/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: promptData.name.trim(),
          content: promptData.content.trim(),
          status: promptData.status
        }),
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      toast.success('Prompt updated successfully')
      return data.prompt
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      toast.error(`Failed to update prompt: ${errorMessage}`)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const deletePrompt = useCallback(async (id: string): Promise<boolean> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/prompts/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      toast.success('Prompt deleted successfully')
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      toast.error(`Failed to delete prompt: ${errorMessage}`)
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  // Batch operations
  const batchUpdateStatus = useCallback(async (promptIds: string[], status: 'active' | 'inactive' | 'paused'): Promise<boolean> => {
    try {
      setLoading(true)
      setError(null)

      const promises = promptIds.map(id => 
        fetch(`/api/prompts/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        })
      )

      const responses = await Promise.all(promises)
      const failedUpdates = responses.filter(response => !response.ok)

      if (failedUpdates.length > 0) {
        throw new Error(`Failed to update ${failedUpdates.length} out of ${promptIds.length} prompts`)
      }

      toast.success(`Successfully updated ${promptIds.length} prompt(s)`)
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      toast.error(`Batch update failed: ${errorMessage}`)
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  const batchDelete = useCallback(async (promptIds: string[]): Promise<boolean> => {
    try {
      setLoading(true)
      setError(null)

      const promises = promptIds.map(id => 
        fetch(`/api/prompts/${id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
        })
      )

      const responses = await Promise.all(promises)
      const failedDeletes = responses.filter(response => !response.ok)

      if (failedDeletes.length > 0) {
        throw new Error(`Failed to delete ${failedDeletes.length} out of ${promptIds.length} prompts`)
      }

      toast.success(`Successfully deleted ${promptIds.length} prompt(s)`)
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      toast.error(`Batch delete failed: ${errorMessage}`)
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    fetchPrompts,
    fetchPrompt,
    createPrompt,
    updatePrompt,
    deletePrompt,
    batchUpdateStatus,
    batchDelete,
  }
}