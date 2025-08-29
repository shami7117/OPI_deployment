// hooks/use-stream-selection.ts
import { useMemo, useEffect } from 'react'
import { Project, Employee } from './use-streams'
import { useProjectsAndStreams } from './use-projects-and-streams'





interface UseStreamSelectionProps {
  selectedOrganisation: any
  selectedProjectId: string | null
  setSelectedProjectId: (id: string | null) => void
  selectedStreamId: string | null
  setSelectedStreamId: (id: string | null) => void
}

interface UseStreamSelectionReturn {
  activeProjects: Project[]
  availableStreams: any[]
  changeManagers: Employee[]
  allStreams: any[]
  handleProjectSelect: (projectId: string) => void
  handleStreamSelect: (streamId: string) => void
}

export function useStreamSelection({
  selectedOrganisation,
  selectedProjectId,
  setSelectedProjectId,
  selectedStreamId,
  setSelectedStreamId,
}: UseStreamSelectionProps): UseStreamSelectionReturn {
    console.log(" selectedStreamId", selectedStreamId)
  // Computed values
 const activeProjects = useMemo(() => 
    selectedOrganisation?.projects.filter((p: Project) => 
      p.status?.toLowerCase() === "active"
    ) || []
  , [selectedOrganisation?.projects])
  const allStreams = useMemo(() => 
    selectedOrganisation?.streams || []
  , [selectedOrganisation?.streams])

  const changeManagers = useMemo(() => 
    selectedOrganisation?.employees.filter((e: Employee) => 
      e.role === "MANAGER" || e.role === "ADMIN" || e.role === "OWNER"
    ) || []
  , [selectedOrganisation?.employees])


  // Get company slug from organization
  const companySlug = selectedOrganisation?.slug || null
  
  // Use the API-based hook
  const {
    handleProjectSelect: apiHandleProjectSelect,
    handleStreamSelect: apiHandleStreamSelect,
    isLoading,
    error,
  } = useProjectsAndStreams(companySlug)

 

  const availableStreams = useMemo(() => {
    if (!selectedProjectId) return []
    return allStreams.filter((s: any) => s.projectId === selectedProjectId)
  }, [selectedProjectId, allStreams])

  // Auto-select first project if none selected
  useEffect(() => {
    if (!selectedProjectId && activeProjects.length > 0) {
      setSelectedProjectId(activeProjects[0].id)
    }
  }, [activeProjects, selectedProjectId, setSelectedProjectId])

  // Auto-select valid stream when project changes
  useEffect(() => {
    if (selectedProjectId) {
      const streamsForProject = allStreams.filter((s: any) => s.projectId === selectedProjectId)
      const currentStreamIsValid = streamsForProject.some((s: any) => s.id === selectedStreamId)
      if (!currentStreamIsValid) {
        setSelectedStreamId(streamsForProject.length > 0 ? streamsForProject[0].id : null)
      }
    }
  }, [selectedProjectId, selectedStreamId, allStreams, setSelectedStreamId])

  // Handlers
  const handleProjectSelect = (projectId: string) => {
    apiHandleProjectSelect(projectId)

    setSelectedProjectId(projectId)
  }

  const handleStreamSelect = (streamId: string) => {
    setSelectedStreamId(streamId)
        apiHandleStreamSelect(streamId)

  }

  return {
    activeProjects,
    availableStreams,
    changeManagers,
    allStreams,
    handleProjectSelect,
    handleStreamSelect,
  }
}