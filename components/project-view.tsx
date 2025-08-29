"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useCompany } from "@/app/context/company-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { DatePicker } from "@/components/ui/date-picker"
import { ProjectStreamsTable } from "./project-streams-table"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

interface User {
  id: string
  name: string | null
  firstName: string | null
  lastName: string | null
  email: string
  role: string
  jobTitle: string | null
}

interface Project {
  id: string
  name: string
  description: string | null
  startDate: string | null
  endDate: string | null
  budget: string | null
  priority: string
  status: string,
  promptId: string,
  manager: User
  _count: {
    streams: number
  }
}

interface Stream {
  id: string
  name: string
  description: string | null
  startDate: string | null
  endDate: string | null
  status: string
  projectId: string
  manager: {
    id: string
    firstName: string | null
    lastName: string | null
    name: string | null
    email: string
    jobTitle: string | null
  }
  _count: {
    members: number
  }
}

interface Prompt {
  id: string
  name: string
  status: string
}

export function ProjectView() {
  const router = useRouter()
  const { selectedOrganisation } = useCompany()
  const [selectedProjectId, setSelectedProjectId] = React.useState<string | undefined>()
  const [selectedChangeManagerId, setSelectedChangeManagerId] = React.useState<string | undefined>()
  const [startDate, setStartDate] = React.useState<Date | undefined>()
  const [endDate, setEndDate] = React.useState<Date | undefined>()
  const [selectedPromptId, setSelectedPromptId] = React.useState<string | undefined>()
  
  // Data states
  const [projects, setProjects] = React.useState<Project[]>([])
  const [managers, setManagers] = React.useState<User[]>([])
  const [prompts, setPrompts] = React.useState<Prompt[]>([])
  const [streams, setStreams] = React.useState<Stream[]>([])
  
  // Loading states
  const [isLoadingProjects, setIsLoadingProjects] = React.useState(true)
  const [isLoadingManagers, setIsLoadingManagers] = React.useState(true)
  const [isLoadingPrompts, setIsLoadingPrompts] = React.useState(true)
  const [isLoadingStreams, setIsLoadingStreams] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)

  // Error states
  const [error, setError] = React.useState<string | null>(null)
  console.log("selectedOrganisation", selectedOrganisation)
  // Get company slug from context or URL
  const companySlug =window.location.pathname.split('/')[1]

  // Simulating user role. In a real app, this would come from an auth context.
  const userRole = "admin"

  const selectedProject = React.useMemo(
    () => projects.find((p) => p.id === selectedProjectId),
    [projects, selectedProjectId]
  )

  const activeProjects = React.useMemo(
    () => projects.filter((p) => p.status === "ACTIVE"),
    [projects]
  )

  const activePrompts = React.useMemo(
    () => prompts.filter((p) => p.status === "ACTIVE"),
    [prompts]
  )

  // Fetch projects
  const fetchProjects = React.useCallback(async () => {
    if (!companySlug) return

    try {
      setIsLoadingProjects(true)
      setError(null)
      
      const response = await fetch(`/api/${companySlug}/projects`)
      if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.statusText}`)
      }
      
      const data = await response.json()
      setProjects(data.projects || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch projects'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoadingProjects(false)
    }
  }, [companySlug])

  // Fetch users (managers)
  const fetchManagers = React.useCallback(async () => {
    if (!companySlug) return

    try {
      setIsLoadingManagers(true)
      
      const response = await fetch(`/api/${companySlug}/users?roles=MANAGER,ADMIN,OWNER`)
      if (!response.ok) {
        throw new Error(`Failed to fetch managers: ${response.statusText}`)
      }
      
      const data = await response.json()
      setManagers(data.users || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch managers'
      console.error(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoadingManagers(false)
    }
  }, [companySlug])

  // Fetch prompts
  const fetchPrompts = React.useCallback(async () => {
    if (!companySlug) return

    try {
      setIsLoadingPrompts(true)
      
      const response = await fetch(`/api/${companySlug}/prompts`)
      if (!response.ok) {
        throw new Error(`Failed to fetch prompts: ${response.statusText}`)
      }
      
      const data = await response.json()
      setPrompts(data.prompts || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch prompts'
      console.error(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoadingPrompts(false)
    }
  }, [companySlug])

  // Fetch streams for selected project
  const fetchStreams = React.useCallback(async (projectId: string) => {
    if (!companySlug || !projectId) return

    try {
      setIsLoadingStreams(true)
      
      const response = await fetch(`/api/${companySlug}/projects/${projectId}/streams`)
      if (!response.ok) {
        throw new Error(`Failed to fetch streams: ${response.statusText}`)
      }
      
      const data = await response.json()
      setStreams(data.streams || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch streams'
      console.error(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoadingStreams(false)
    }
  }, [companySlug])

  // Initial data fetching
  React.useEffect(() => {
    if (companySlug) {
      fetchProjects()
      fetchManagers()
      fetchPrompts()
    }
  }, [companySlug, fetchProjects, fetchManagers, fetchPrompts])

  // Auto-select first project if none selected
  React.useEffect(() => {
    if (activeProjects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(activeProjects[0].id)
    }
  }, [activeProjects, selectedProjectId])

  // Populate form when project is selected
  React.useEffect(() => {
    if (selectedProject) {
      setSelectedChangeManagerId(selectedProject.manager.id)
      setStartDate(selectedProject.startDate ? new Date(selectedProject.startDate) : undefined)
      setEndDate(selectedProject.endDate ? new Date(selectedProject.endDate) : undefined)
      setSelectedPromptId(selectedProject.promptId || undefined)
      
      // Fetch streams for this project
      fetchStreams(selectedProject.id)
    } else {
      setStreams([])
    }
  }, [selectedProject, fetchStreams])

  const handleSaveChanges = async () => {
    if (!selectedProjectId || !selectedChangeManagerId || !companySlug) {
      toast.error("Missing required fields")
      return
    }

    try {
      setIsSaving(true)

      const updateData = {
        managerId: selectedChangeManagerId,
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString(),
        ...(selectedPromptId && { promptId: selectedPromptId })
      }

      const response = await fetch(`/api/${companySlug}/projects/${selectedProjectId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `Failed to update project: ${response.statusText}`)
      }

      const data = await response.json()
      
      // Update local state with the updated project
      setProjects(prev => prev.map(p => 
        p.id === selectedProjectId ? { ...p, ...data.project } : p
      ))

      toast.success("Project updated successfully!")
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update project'
      toast.error(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  if (!companySlug) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Company Selected</CardTitle>
          <CardDescription>Please select a company to view projects.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (error && isLoadingProjects) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Error Loading Projects</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button onClick={() => fetchProjects()} variant="outline">
            Try Again
          </Button>
        </CardFooter>
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle>Project Details</CardTitle>
              <CardDescription>Select a project to view its details and assign a change manager.</CardDescription>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              <div className="w-full sm:w-auto sm:min-w-[250px]">
                <Select 
                  value={selectedProjectId || ""} 
                  onValueChange={setSelectedProjectId}
                  disabled={isLoadingProjects}
                >
                  <SelectTrigger id="project-select">
                    <SelectValue placeholder={isLoadingProjects ? "Loading projects..." : "Select an active project"} />
                  </SelectTrigger>
                  <SelectContent>
                    {activeProjects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoadingProjects ? (
            <div className="flex h-48 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading projects...</span>
            </div>
          ) : selectedProject ? (
            <div className="space-y-4 rounded-lg border bg-muted/50 p-4">
              <div>
                <Label>Project Context</Label>
                <Textarea 
                  value={selectedProject.description || ""} 
                  readOnly 
                  className="mt-1 h-24 bg-background" 
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <DatePicker date={startDate} setDate={setStartDate} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <DatePicker date={endDate} setDate={setEndDate} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="manager-select">Change Manager</Label>
                <Select 
                  value={selectedChangeManagerId} 
                  onValueChange={setSelectedChangeManagerId}
                  disabled={isLoadingManagers}
                >
                  <SelectTrigger id="manager-select">
                    <SelectValue placeholder={isLoadingManagers ? "Loading managers..." : "Select a change manager"} />
                  </SelectTrigger>
                  <SelectContent>
                    {managers.map((manager) => (
                      <SelectItem key={manager.id} value={manager.id}>
                        {manager.name || `${manager.firstName || ''} ${manager.lastName || ''}`.trim() || manager.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {userRole === "admin" && (
                <div className="space-y-2">
                  <Label htmlFor="prompt-select">Select Prompt</Label>
                  <Select 
                    value={selectedPromptId} 
                    onValueChange={setSelectedPromptId}
                    disabled={isLoadingPrompts}
                  >
                    <SelectTrigger id="prompt-select">
                      <SelectValue placeholder={isLoadingPrompts ? "Loading prompts..." : "Select a prompt"} />
                    </SelectTrigger>
                    <SelectContent>
                      {activePrompts.map((prompt) => (
                        <SelectItem key={prompt.id} value={prompt.id}>
                          {prompt.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          ) : (
            <div className="flex h-48 items-center justify-center rounded-lg border border-dashed">
              <p className="text-muted-foreground">
                {activeProjects.length > 0 ? "Select a project to see details" : "This company has no active projects."}
              </p>
            </div>
          )}
        </CardContent>
        <CardFooter className="justify-end">
          <Button 
            onClick={handleSaveChanges} 
            disabled={!selectedProject || isSaving || isLoadingManagers}
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </CardFooter>
      </Card>

      {selectedProject && (
        <div>
          <h3 className="mb-4 text-xl font-semibold">Streams in {selectedProject.name}</h3>
          {isLoadingStreams ? (
            <Card>
              <CardContent className="flex h-32 items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                <span>Loading streams...</span>
              </CardContent>
            </Card>
          ) : (
              <ProjectStreamsTable streams={streams} />
          )}
        </div>
      )}
    </div>
  )
}