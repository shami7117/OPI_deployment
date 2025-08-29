// hooks/use-api.ts
import { useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useToast } from '@/hooks/use-toast'

interface ApiError {
  error: string
  details?: any
}

interface ApiResponse<T> {
  data?: T
  error?: ApiError
}

interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: ApiError | null
}

export function useApi<T>() {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  })
  const { data: session } = useSession()
  const { toast } = useToast()

  const request = useCallback(async (
    url: string,
    options: RequestInit = {}
  ): Promise<T | null> => {
    if (!session) {
      const error = { error: 'Not authenticated' }
      setState({ data: null, loading: false, error })
      return null
    }

    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Request failed')
      }

      setState({ data, loading: false, error: null })
      return data
    } catch (error) {
      const apiError = {
        error: error instanceof Error ? error.message : 'Unknown error'
      }
      setState({ data: null, loading: false, error: apiError })
      
      toast({
        title: 'Error',
        description: apiError.error,
        variant: 'destructive',
      })
      
      return null
    }
  }, [session, toast])

  const get = useCallback((url: string) => request(url), [request])
  
  const post = useCallback((url: string, data: any) => 
    request(url, {
      method: 'POST',
      body: JSON.stringify(data),
    }), [request]
  )
  
  const put = useCallback((url: string, data: any) => 
    request(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    }), [request]
  )
  
  const del = useCallback((url: string) => 
    request(url, { method: 'DELETE' }), [request]
  )

  return {
    ...state,
    get,
    post,
    put,
    delete: del,
    request,
  }
}

