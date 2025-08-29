// hooks/use-admin-dashboard.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, useMemo } from 'react'
import { toast } from 'sonner'

// Types for the admin dashboard
export interface AdminCompany {
  id: string
  slug: string
  companyName: string
  status: "ACTIVE" | "PAUSED" | "NON_ACTIVE"
  onboardingDate: string
  salesPerson: {
    firstName: string
    lastName: string
    email: string
  } | null
  activeProjects: number
  activeEmployees: number
  activeStreams: number
  size: string
  createdAt: string
  sector: string
  description: string | null
  website: string | null
}

export interface PaginationInfo {
  currentPage: number
  totalPages: number
  totalCount: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface AdminCompaniesResponse {
  companies: AdminCompany[]
  pagination: PaginationInfo
}

export interface AdminCompaniesFilters {
  search?: string
  status?: string
  page?: number
  limit?: number
}

// API Error type
export interface ApiError extends Error {
  status?: number
  details?: any
}

// API functions
const adminApi = {
  getCompanies: async (filters: AdminCompaniesFilters): Promise<AdminCompaniesResponse> => {
    const params = new URLSearchParams()
    
    if (filters.page) params.append('page', filters.page.toString())
    if (filters.limit) params.append('limit', filters.limit.toString())
    if (filters.search?.trim()) params.append('search', filters.search.trim())
    if (filters.status && filters.status !== 'all') params.append('status', filters.status)

    const response = await fetch(`/api/companies?${params.toString()}`, {
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const error = new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`) as ApiError
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  },

  createCompany: async (data: {
    name: string
    slug: string
    sector: string
    description?: string
    website?: string
    companySize?: string
    salesPerson?: {
      firstName: string
      lastName: string
      email: string
      phoneNumber?: string
    }
  }): Promise<{ company: AdminCompany; message: string }> => {
    const response = await fetch('/api/companies', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const error = new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`) as ApiError
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  },
}

// Query keys
export const adminQueryKeys = {
  companies: (filters: AdminCompaniesFilters) => ['admin-companies', filters] as const,
  companiesBase: () => ['admin-companies'] as const,
}

// Utility function to create consistent error messages
const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message
  }
  if (typeof error === 'string') {
    return error
  }
  return 'An unexpected error occurred'
}

// Main admin dashboard hook
export function useAdminDashboard() {
  const queryClient = useQueryClient()
  
  // Filter state
  const [filters, setFilters] = useState<AdminCompaniesFilters>({
    page: 1,
    limit: 10,
    search: '',
    status: 'all',
  })

  // Memoized query key to prevent unnecessary refetches
  const queryKey = useMemo(() => adminQueryKeys.companies(filters), [filters])

  // Companies query with optimized caching
  const companiesQuery = useQuery({
    queryKey,
    queryFn: () => adminApi.getCompanies(filters),
    staleTime: 2 * 60 * 1000, // Consider data stale after 2 minutes
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    retry: (failureCount, error) => {
      // Don't retry on 4xx errors
      if (error && typeof error === 'object' && 'status' in error && 
          typeof error.status === 'number' && error.status >= 400 && error.status < 500) {
        return false
      }
      return failureCount < 3
    },
    // Enable background refetch when user navigates back
    refetchOnMount: 'always',
  })

  // Create company mutation
  const createCompanyMutation = useMutation({
    mutationFn: adminApi.createCompany,
    onMutate: () => {
      toast.loading('Creating company...', { id: 'create-company' })
    },
    onSuccess: (data) => {
      // Invalidate companies query to refetch with new data
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.companiesBase() })
      toast.success(data.message || 'Company created successfully', { id: 'create-company' })
      
      // Reset to first page to see the new company
      updateFilters({ page: 1 })
    },
    onError: (error: ApiError) => {
      const errorMessage = getErrorMessage(error)
      toast.error(errorMessage, { id: 'create-company' })
      console.error('Create company error:', error)
    },
  })

  // Filter update functions
  const updateFilters = (newFilters: Partial<AdminCompaniesFilters>) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
      // Reset page when search or status filters change
      ...(newFilters.search !== undefined || newFilters.status !== undefined 
        ? { page: 1 } 
        : {}),
    }))
  }

  const setSearch = (search: string) => {
    updateFilters({ search })
  }

  const setStatus = (status: string) => {
    updateFilters({ status })
  }

  const setPage = (page: number) => {
    updateFilters({ page })
  }

  const clearFilters = () => {
    setFilters({
      page: 1,
      limit: 10,
      search: '',
      status: 'all',
    })
  }

  // Navigation helpers
  const goToNextPage = () => {
    if (companiesQuery.data?.pagination.hasNextPage) {
      setPage((filters.page || 1) + 1)
    }
  }

  const goToPreviousPage = () => {
    if (companiesQuery.data?.pagination.hasPreviousPage) {
      setPage(Math.max(1, (filters.page || 1) - 1))
    }
  }

  // Manual refetch function
  const refetchCompanies = () => {
    return companiesQuery.refetch()
  }

  // Prefetch next page for better UX
  const prefetchNextPage = () => {
    if (companiesQuery.data?.pagination.hasNextPage) {
      const nextPageFilters = { ...filters, page: (filters.page || 1) + 1 }
      queryClient.prefetchQuery({
        queryKey: adminQueryKeys.companies(nextPageFilters),
        queryFn: () => adminApi.getCompanies(nextPageFilters),
        staleTime: 2 * 60 * 1000,
      })
    }
  }

  // Auto-prefetch next page when current page loads successfully
  if (companiesQuery.isSuccess && companiesQuery.data.pagination.hasNextPage) {
    setTimeout(prefetchNextPage, 1000) // Prefetch after 1 second
  }

  return {
    // Data
    companies: companiesQuery.data?.companies || [],
    pagination: companiesQuery.data?.pagination || {
      currentPage: 1,
      totalPages: 1,
      totalCount: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    },
    
    // Loading states
    isLoading: companiesQuery.isLoading,
    isFetching: companiesQuery.isFetching,
    isError: companiesQuery.isError,
    error: companiesQuery.error,
    
    // Filters
    filters,
    updateFilters,
    setSearch,
    setStatus,
    setPage,
    clearFilters,
    
    // Navigation
    goToNextPage,
    goToPreviousPage,
    
    // Actions
    createCompany: createCompanyMutation.mutate,
    isCreatingCompany: createCompanyMutation.isPending,
    
    // Utilities
    refetchCompanies,
    prefetchNextPage,
    
    // Query client for advanced usage
    queryClient,
  }
}