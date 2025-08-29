// hooks/use-projects-and-streams.ts
import { useQuery } from '@tanstack/react-query'
import { useState, useMemo, useCallback } from 'react'

interface Project {
  id: string
  name: string
  description: string | null
  startDate: string
  endDate: string
  budget: number | null
  priority: string
  status: string
  createdAt: string
  manager: {
    id: string
    firstName: string
    lastName: string
    name: string | null
    email: string
    role: string
    jobTitle: string | null
  }
  streams: Stream[]
  _count: { streams: number }
}

interface Stream {
  id: string
  name: string
  description: string | null
  startDate: string
  endDate: string
  status: string
  emailFrequency: string
  emailStartDate: string | null
  emailEndDate: string | null
  createdAt: string
  project: {
    id: string
    name: string
    status: string
  }
  manager: {
    id: string
    firstName: string
    lastName: string
    name: string | null
    email: string
    role: string
  }
  members: Array<{
    userId: string
    status: string
    assignedAt: string
    user: {
      id: string
      firstName: string
      lastName: string
      name: string | null
      email: string
      role: string
      jobTitle: string | null
    }
  }>
  _count: { members: number }
}

interface ProjectsResponse {
  projects: Project[]
}

interface StreamsResponse {
  streams: Stream[]
}

// Fetch projects for a company
const fetchProjects = async (companySlug: string): Promise<Project[]> => {
  if (!companySlug) return []
  
  const response = await fetch(`/api/${companySlug}/projects`)
  if (!response.ok) {
    throw new Error('Failed to fetch projects')
  }
  
  const data: ProjectsResponse = await response.json()
  return data.projects
}

// Fetch streams for a company (optionally filtered by project)
const fetchStreams = async (companySlug: string, projectId?: string): Promise<Stream[]> => {
  if (!companySlug) return []
  
  const url = projectId 
    ? `/api/${companySlug}/streams?projectId=${projectId}`
    : `/api/${companySlug}/streams`
    
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Failed to fetch streams')
  }
  
  const data: StreamsResponse = await response.json()
  return data.streams
}

export function useProjectsAndStreams(companySlug: string | null) {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [selectedStreamId, setSelectedStreamId] = useState<string | null>(null)

  // Fetch projects
  const {
    data: projects = [],
    isLoading: projectsLoading,
    error: projectsError
  } = useQuery({
    queryKey: ['projects', companySlug],
    queryFn: () => fetchProjects(companySlug!),
    enabled: !!companySlug,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  // Fetch streams (all streams initially, then filter by project if selected)
  const {
    data: allStreams = [],
    isLoading: streamsLoading,
    error: streamsError
  } = useQuery({
    queryKey: ['streams', companySlug, selectedProjectId],
    queryFn: () => fetchStreams(companySlug!, selectedProjectId || undefined),
    enabled: !!companySlug,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  // Filter active projects
  const activeProjects = useMemo(() => {
    if (!Array.isArray(projects)) {
      return []
    }
    return projects?.filter(project => project.status === 'ACTIVE')
  }, [projects])

  // Get available streams for selected project
  const availableStreams = useMemo(() => {
    if (!selectedProjectId) return []
    return allStreams.filter(stream => stream.project.id === selectedProjectId)
  }, [allStreams, selectedProjectId])

  // Get change managers (users with manager roles)
  const changeManagers = useMemo(() => {
    const managers = new Map()
    
    // Add project managers
    projects.forEach(project => {
      if (project.manager && !managers.has(project.manager.id)) {
        managers.set(project.manager.id, project.manager)
      }
    })
    
    // Add stream managers
    allStreams.forEach(stream => {
      if (stream.manager && !managers.has(stream.manager.id)) {
        managers.set(stream.manager.id, stream.manager)
      }
    })
    
    return Array.from(managers.values())
  }, [projects, allStreams])

  // Handle project selection
  const handleProjectSelect = useCallback((projectId: string) => {
    setSelectedProjectId(projectId)
    setSelectedStreamId(null) // Reset stream selection when project changes
  }, [])

  // Handle stream selection
  const handleStreamSelect = useCallback((streamId: string) => {
    setSelectedStreamId(streamId)
  }, [])

  // Get selected project data
  const selectedProject = useMemo(() => {
    return projects.find(p => p.id === selectedProjectId) || null
  }, [projects, selectedProjectId])

  // Get selected stream data
  const selectedStream = useMemo(() => {
    return allStreams.find(s => s.id === selectedStreamId) || null
  }, [allStreams, selectedStreamId])

  return {
    // Data
    projects,
    activeProjects,
    allStreams,
    availableStreams,
    changeManagers,
    selectedProject,
    selectedStream,
    
    // Selection state
    selectedProjectId,
    selectedStreamId,
    
    // Selection handlers
    handleProjectSelect,
    handleStreamSelect,
    setSelectedProjectId,
    setSelectedStreamId,
    
    // Loading states
    projectsLoading,
    streamsLoading,
    isLoading: projectsLoading || streamsLoading,
    
    // Errors
    projectsError,
    streamsError,
    error: projectsError || streamsError,
  }
}