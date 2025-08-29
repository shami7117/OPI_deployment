"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Loader2 } from "lucide-react"
import type { Project, Stream } from "@/hooks/use-company-api"

interface Step1Props {
  projects: Project[]
  streams: Stream[]
  projectId: string | null
  setProjectId: (id: string | null) => void
  streamId: string | null
  setStreamId: (id: string | null) => void
  nextStep: () => void
  onCancel: () => void
  isLoading?: boolean
}

export default function Step1SelectStream({
  projects,
  streams,
  projectId,
  setProjectId,
  streamId,
  setStreamId,
  nextStep,
  onCancel,
  isLoading = false,
}: Step1Props) {
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  // Filter streams based on selected project
  const filteredStreams = React.useMemo(() => {
    if (!projectId) return []
    return streams.filter(stream => stream.project.id === projectId)
  }, [streams, projectId])

  const handleProjectChange = (value: string) => {
    setProjectId(value)
    setStreamId(null) // Reset stream selection when project changes
    setErrors({}) // Clear errors
  }

  const handleStreamChange = (value: string) => {
    setStreamId(value)
    setErrors({}) // Clear errors
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!projectId) {
      newErrors.projectId = "Please select a project."
    }
    if (!streamId) {
      newErrors.streamId = "Please select a stream."
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validate()) {
      nextStep()
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading projects and streams...</span>
      </div>
    )
  }

  return (
    <>
      <DialogDescription>
        Step 1 of 2: Select a project and stream to add the employee to.
      </DialogDescription>
      
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label>Select Project</Label>
          {projects.length === 0 ? (
            <div className="text-sm text-muted-foreground p-3 border rounded-md">
              No active projects found. Please create a project first.
            </div>
          ) : (
            <>
              <Select value={projectId || ""} onValueChange={handleProjectChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a project" />
                </SelectTrigger>
                <SelectContent 
                  className="max-w-[calc(100vw-2rem)] sm:max-w-[calc(100vw-4rem)] md:max-w-full"
                  position="popper"
                  sideOffset={5}
                  avoidCollisions={true}
                >
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id} className="max-w-full">
                      <div className="flex flex-col items-start min-w-0 w-full">
                        <span className="font-medium truncate w-full">{project.name}</span>
                        {/* <span className="text-xs text-muted-foreground truncate w-full">
                          {project.description || 'No description'} • Manager: {project.manager.firstName} {project.manager.lastName}
                        </span> */}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.projectId && <p className="text-sm text-red-500">{errors.projectId}</p>}
            </>
          )}
        </div>

        <div className="space-y-2">
          <Label>Select Stream</Label>
          {!projectId ? (
            <div className="text-sm text-muted-foreground p-3 border rounded-md bg-muted/50">
              Please select a project first to view available streams.
            </div>
          ) : filteredStreams.length === 0 ? (
            <div className="text-sm text-muted-foreground p-3 border rounded-md">
              No active streams found in this project. Please create a stream first.
            </div>
          ) : (
            <>
              <Select value={streamId || ""} onValueChange={handleStreamChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a stream" />
                </SelectTrigger>
                <SelectContent 
                  className="max-w-[calc(100vw-2rem)] sm:max-w-[calc(100vw-4rem)] md:max-w-full"
                  position="popper"
                  sideOffset={5}
                  avoidCollisions={true}
                >
                  {filteredStreams.map((stream) => (
                    <SelectItem key={stream.id} value={stream.id} className="max-w-full">
                      <div className="flex flex-col items-start min-w-0 w-full">
                        <span className="font-medium truncate w-full">{stream.name}</span>
                        {/* <span className="text-xs text-muted-foreground truncate w-full">
                          {stream.description || 'No description'} • {stream.emailFrequency.replace('_', ' ').toLowerCase()} • {stream._count?.members || 0} members
                        </span> */}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.streamId && <p className="text-sm text-red-500">{errors.streamId}</p>}
            </>
          )}
        </div>

        {projectId && streamId && (
          <div className="p-3 bg-muted/50 rounded-md">
            <h4 className="text-sm font-medium mb-1">Selection Summary</h4>
            <div className="text-xs text-muted-foreground space-y-1">
              {(() => {
                const selectedStream = filteredStreams.find(s => s.id === streamId)
                const selectedProject = projects.find(p => p.id === projectId)
                return (
                  <>
                    <div className="truncate"><strong>Project:</strong> {selectedProject?.name}</div>
                    <div className="truncate"><strong>Stream:</strong> {selectedStream?.name}</div>
                    <div><strong>Email Frequency:</strong> {selectedStream?.emailFrequency.replace('_', ' ').toLowerCase()}</div>
                    <div><strong>Current Members:</strong> {selectedStream?._count?.members || 0}</div>
                    <div className="truncate"><strong>Manager:</strong> {selectedStream?.manager.firstName} {selectedStream?.manager.lastName}</div>
                  </>
                )
              })()}
            </div>
          </div>
        )}
      </div>
      
      <DialogFooter className="flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
        <Button variant="outline" onClick={onCancel} className="w-full sm:w-auto">
          Cancel
        </Button>
        <Button 
          onClick={handleNext}
          disabled={projects.length === 0 || (!projectId || !streamId)}
          className="w-full sm:w-auto"
        >
          Next Step
        </Button>
      </DialogFooter>
    </>
  )
}