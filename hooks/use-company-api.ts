// hooks/use-company-api.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

// Types matching your schema
export interface Company {
  id: string
  slug: string
  name: string
  sector: string
  description?: string | null
  website?: string | null
  companySize: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  onboardedAt: string
  salesPerson?: {
    id: string
    firstName: string
    lastName: string
    email: string
    phoneNumber?: string | null
  } | null
  users: User[]
  employees: User[] // Added this line to fix TypeScript error
  projects: Project[]
  streams: Stream[]
  _count: {
    users: number
    projects: number
    streams: number
    activeUsers: number
    activeProjects: number
    activeStreams: number
  }
}

export interface User {
  id: string
  firstName?: string | null
  lastName?: string | null
  name?: string | null
  email: string
  role: 'EMPLOYEE' | 'MANAGER' | 'ADMIN' | 'OWNER' | 'CHANGE_MANAGER'
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  jobTitle?: string | null
  department?: string | null
  phoneNumber?: string | null
  image?: string | null
  streamMemberships?: StreamMember[]
}

export interface Project {
  id: string
  name: string
  description?: string | null
  startDate?: string | null
  endDate?: string | null
  budget?: number | null
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  manager: User
  streams?: Stream[]
  _count?: {
    streams: number
  }
}

export interface Stream {
  id: string
  name: string
  description?: string | null
  startDate?: string | null
  endDate?: string | null
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  emailFrequency: 'DAILY' | 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS'
  emailStartDate?: string | null
  emailEndDate?: string | null
  project: {
    id: string
    name: string
  }
  manager: User
  members?: StreamMember[]
  _count?: {
    members: number
  }
}

export interface StreamMember {
  streamId: string
  userId: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  user: User
  assignedAt: string
}

// API Error type
export interface ApiError extends Error {
  status?: number
  details?: any
}

// Update Company Data Type
export interface UpdateCompanyData {
  name?: string
  sector?: string
  description?: string | null
  website?: string | null
  status?: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  salesPerson?: {
    id?: string
    firstName: string
    lastName: string
    email: string
    phoneNumber?: string | null
  }
}

// API Response Types
export interface ApiResponse<T> {
  data?: T
  message?: string
  error?: string
  success?: boolean
}

export interface CompanyResponse extends ApiResponse<Company> {
  company: Company
}

export interface UpdateCompanyResponse extends ApiResponse<Company> {
  company: Company
  message: string
}

// API functions
const apiRequest = async <T>(url: string, options?: RequestInit): Promise<T> => {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    })

    const data = await response.json()

    if (!response.ok) {
      const error = new Error(data.error || data.message || `HTTP error! status: ${response.status}`) as ApiError
      error.status = response.status
      error.details = data
      throw error
    }

    return data
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error('An unexpected error occurred')
  }
}

// Company API functions
export const companyApi = {
  getCompany: (slug: string): Promise<CompanyResponse> =>
    apiRequest(`/api/${slug}/company`),

  updateCompany: (slug: string, data: UpdateCompanyData): Promise<UpdateCompanyResponse> =>
    apiRequest(`/api/${slug}/company`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  getProjects: (slug: string): Promise<{ projects: Project[] }> =>
    apiRequest(`/api/${slug}/projects`),

  createProject: (slug: string, data: {
    name: string
    description?: string
    startDate: string
    endDate: string
    budget?: number
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    status?: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
    managerId?: string
    newManager?: {
      firstName: string
      lastName: string
      email: string
      jobTitle?: string
      department?: string
      phoneNumber?: string
    }
  }): Promise<{ project: Project; message: string }> =>
    apiRequest(`/api/${slug}/projects`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getStreams: (slug: string, projectId?: string): Promise<{ streams: Stream[] }> => {
    const searchParams = new URLSearchParams()
    if (projectId) searchParams.append('projectId', projectId)
    return apiRequest(`/api/${slug}/streams${searchParams.toString() ? `?${searchParams.toString()}` : ''}`)
  },

  createStream: (slug: string, data: {
    projectId: string
    name: string
    description?: string
    startDate: string
    endDate: string
    status?: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
    managerId: string
    emailFrequency: 'DAILY' | 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS'
    emailStartDate?: string
    emailEndDate?: string
  }): Promise<{ stream: Stream; message: string }> =>
    apiRequest(`/api/${slug}/streams`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getEmployees: (slug: string, role?: string): Promise<{ employees: User[] }> => {
    const searchParams = new URLSearchParams()
    if (role) searchParams.append('role', role)
    return apiRequest(`/api/${slug}/employees${searchParams.toString() ? `?${searchParams.toString()}` : ''}`)
  },

  createEmployee: (slug: string, data: {
    firstName: string
    lastName: string
    email: string
    jobTitle?: string
    department?: string
    phoneNumber?: string
    role?: 'EMPLOYEE' | 'MANAGER' | 'ADMIN' | 'OWNER'
    streamId?: string
  }): Promise<{ employee: User; message: string }> =>
    apiRequest(`/api/${slug}/employees`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  addEmployeeToStream: (slug: string, streamId: string, employeeId: string): Promise<{ member: StreamMember; message: string }> =>
    apiRequest(`/api/${slug}/streams/${streamId}/members`, {
      method: 'POST',
      body: JSON.stringify({ employeeId }),
    }),
}

// Query keys
export const queryKeys = {
  company: (slug: string) => ['company', slug] as const,
  projects: (slug: string) => ['projects', slug] as const,
  streams: (slug: string, projectId?: string) => ['streams', slug, projectId] as const,
  employees: (slug: string, role?: string) => ['employees', slug, role] as const,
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

// Main hook
export function useCompanyApi(slug: string) {
  const queryClient = useQueryClient()

  // Validate slug parameter
  if (!slug || typeof slug !== 'string') {
    throw new Error('Company slug is required and must be a string')
  }

  // Queries
  const useCompanyQuery = () => useQuery({
    queryKey: queryKeys.company(slug),
    queryFn: () => companyApi.getCompany(slug),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    retry: (failureCount, error) => {
      if (error && typeof error === 'object' && 'status' in error && error.status === 404) {
        return false
      }
      return failureCount < 3
    },
    refetchOnWindowFocus: false,
    enabled: !!slug,
  })

  const useProjectsQuery = () => useQuery({
    queryKey: queryKeys.projects(slug),
    queryFn: () => companyApi.getProjects(slug),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
    enabled: !!slug,
  })

  const useStreamsQuery = (projectId?: string) => useQuery({
    queryKey: queryKeys.streams(slug, projectId),
    queryFn: () => companyApi.getStreams(slug, projectId),
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    enabled: !!slug,
  })

  const useEmployeesQuery = (role?: string) => useQuery({
    queryKey: queryKeys.employees(slug, role),
    queryFn: () => companyApi.getEmployees(slug, role),
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    enabled: !!slug,
  })

  // Mutations
  const useUpdateCompany = () => useMutation({
    mutationFn: (data: UpdateCompanyData) => companyApi.updateCompany(slug, data),
    onMutate: () => {
      toast.loading('Updating company...', { id: 'update-company' })
    },
    onSuccess: (data) => {
      // Invalidate and refetch company data
      queryClient.invalidateQueries({ queryKey: queryKeys.company(slug) })
      
      // Optionally update the cache immediately for better UX
      queryClient.setQueryData(queryKeys.company(slug), (oldData: CompanyResponse | undefined) => {
        if (oldData) {
          return {
            ...oldData,
            company: data.company
          }
        }
        return { company: data.company }
      })
      
      toast.success(data.message || 'Company updated successfully', { id: 'update-company' })
    },
    onError: (error: ApiError) => {
      const errorMessage = getErrorMessage(error)
      toast.error(errorMessage, { id: 'update-company' })
      console.error('Update company error:', error)
    },
  })

  const useCreateProject = () => useMutation({
    mutationFn: (data: Parameters<typeof companyApi.createProject>[1]) =>
      companyApi.createProject(slug, data),
    onMutate: () => {
      toast.loading('Creating project...', { id: 'create-project' })
    },
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.projects(slug) })
      queryClient.invalidateQueries({ queryKey: queryKeys.company(slug) })
      toast.success(data.message || 'Project created successfully', { id: 'create-project' })
    },
    onError: (error: ApiError) => {
      const errorMessage = getErrorMessage(error)
      toast.error(errorMessage, { id: 'create-project' })
      console.error('Create project error:', error)
    },
  })

  const useCreateStream = () => useMutation({
    mutationFn: (data: Parameters<typeof companyApi.createStream>[1]) =>
      companyApi.createStream(slug, data),
    onMutate: () => {
      toast.loading('Creating stream...', { id: 'create-stream' })
    },
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.streams(slug) })
      queryClient.invalidateQueries({ queryKey: queryKeys.projects(slug) })
      queryClient.invalidateQueries({ queryKey: queryKeys.company(slug) })
      toast.success(data.message || 'Stream created successfully', { id: 'create-stream' })
    },
    onError: (error: ApiError) => {
      const errorMessage = getErrorMessage(error)
      toast.error(errorMessage, { id: 'create-stream' })
      console.error('Create stream error:', error)
    },
  })

  const useCreateEmployee = () => useMutation({
    mutationFn: (data: Parameters<typeof companyApi.createEmployee>[1]) =>
      companyApi.createEmployee(slug, data),
    onMutate: () => {
      toast.loading('Creating employee...', { id: 'create-employee' })
    },
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.employees(slug) })
      queryClient.invalidateQueries({ queryKey: queryKeys.streams(slug) })
      queryClient.invalidateQueries({ queryKey: queryKeys.company(slug) })
      toast.success(data.message || 'Employee created successfully', { id: 'create-employee' })
    },
    onError: (error: ApiError) => {
      const errorMessage = getErrorMessage(error)
      toast.error(errorMessage, { id: 'create-employee' })
      console.error('Create employee error:', error)
    },
  })

  const useAddEmployeeToStream = () => useMutation({
    mutationFn: ({ streamId, employeeId }: { streamId: string; employeeId: string }) =>
      companyApi.addEmployeeToStream(slug, streamId, employeeId),
    onMutate: () => {
      toast.loading('Adding employee to stream...', { id: 'add-employee-stream' })
    },
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.streams(slug) })
      queryClient.invalidateQueries({ queryKey: queryKeys.company(slug) })
      toast.success(data.message || 'Employee added to stream successfully', { id: 'add-employee-stream' })
    },
    onError: (error: ApiError) => {
      const errorMessage = getErrorMessage(error)
      toast.error(errorMessage, { id: 'add-employee-stream' })
      console.error('Add employee to stream error:', error)
    },
  })

  // Helper function to get fresh company data
  const refetchCompany = () => {
    return queryClient.refetchQueries({ queryKey: queryKeys.company(slug) })
  }

  // Helper function to invalidate all company-related queries
  const invalidateAllQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['company', slug] })
    queryClient.invalidateQueries({ queryKey: ['projects', slug] })
    queryClient.invalidateQueries({ queryKey: ['streams', slug] })
    queryClient.invalidateQueries({ queryKey: ['employees', slug] })
  }

  return {
    // Queries
    useCompanyQuery,
    useProjectsQuery,
    useStreamsQuery,
    useEmployeesQuery,
    
    // Mutations
    useUpdateCompany,
    useCreateProject,
    useCreateStream,
    useCreateEmployee,
    useAddEmployeeToStream,
    
    // Helpers
    refetchCompany,
    invalidateAllQueries,
    
    // Query client access for advanced use cases
    queryClient,
  }
}