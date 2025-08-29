"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Loader2 } from "lucide-react"
import type { NewStreamData } from "../create-stream-dialog"
import { useCompanyApi, type Company } from "@/hooks/use-company-api"

interface Step1Props {
  streamData: NewStreamData
  setStreamData: React.Dispatch<React.SetStateAction<NewStreamData>>
  organisation: Company
  nextStep: () => void
  onCancel: () => void
}

export default function Step1Details({ streamData, setStreamData, organisation, nextStep, onCancel }: Step1Props) {
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const { useProjectsQuery, useEmployeesQuery } = useCompanyApi(organisation.slug)

  // Fetch projects and change managers with proper error handling
  const { 
    data: projectsData, 
    isLoading: isLoadingProjects,
    error: projectsError
  } = useProjectsQuery()
  
  const { 
    data: employeesData, 
    isLoading: isLoadingManagers,
    error: managersError
  } = useEmployeesQuery('CHANGE_MANAGER')

  const activeProjects = projectsData?.projects?.filter((p) => p.status === "ACTIVE") || []
  const changeManagers = employeesData?.employees?.filter((e) => e.status === "ACTIVE") || []

  const validate = () => {
    const newErrors: Record<string, string> = {}
    
    if (!streamData.projectId) {
      newErrors.projectId = "Project is required."
    }
    if (!streamData.name?.trim()) {
      newErrors.name = "Stream name is required."
    }
    if (!streamData.managerId) {
      newErrors.managerId = "Change manager is required."
    }
    if (!streamData.startDate) {
      newErrors.startDate = "Start date is required."
    }
    if (!streamData.endDate) {
      newErrors.endDate = "End date is required."
    }
    
    // Validate that end date is after start date
    if (streamData.startDate && streamData.endDate) {
      const startDate = new Date(streamData.startDate)
      const endDate = new Date(streamData.endDate)
      
      if (endDate <= startDate) {
        newErrors.endDate = "End date must be after start date."
      }
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validate()) {
      nextStep()
    }
  }

  const handleDateChange = (field: 'startDate' | 'endDate', date: Date | undefined) => {
    if (date) {
      setStreamData(prev => ({ 
        ...prev, 
        [field]: date.toISOString() 
      }))
      // Clear related errors
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleProjectChange = (value: string) => {
    setStreamData(prev => ({ ...prev, projectId: value }))
    setErrors(prev => ({ ...prev, projectId: '' }))
  }

  const handleManagerChange = (value: string) => {
    setStreamData(prev => ({ ...prev, managerId: value }))
    setErrors(prev => ({ ...prev, managerId: '' }))
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStreamData(prev => ({ ...prev, name: e.target.value }))
    setErrors(prev => ({ ...prev, name: '' }))
  }

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setStreamData(prev => ({ ...prev, description: e.target.value }))
  }

  const handleStatusChange = (value: string) => {
    setStreamData(prev => ({ 
      ...prev, 
      status: value as NewStreamData['status']
    }))
  }

  const isLoading = isLoadingProjects || isLoadingManagers

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading projects and managers...</span>
      </div>
    )
  }

  if (projectsError || managersError) {
    return (
      <div className="p-4 border border-red-200 rounded-md bg-red-50">
        <p className="text-sm text-red-600">
          Failed to load required data. Please try again.
        </p>
        <Button 
          variant="outline" 
          size="sm" 
          className="mt-2"
          onClick={() => window.location.reload()}
        >
          Retry
        </Button>
      </div>
    )
  }

  return (
    <>
      <DialogDescription>
        Step 1 of 2: Enter the details for the new stream.
      </DialogDescription>
      
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label>Project</Label>
          {activeProjects.length === 0 ? (
            <div className="text-sm text-muted-foreground p-3 border rounded-md bg-muted/50">
              No active projects found. Please create a project first.
            </div>
          ) : (
            <>
              <Select
                value={streamData.projectId}
                onValueChange={handleProjectChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a project" />
                </SelectTrigger>
                <SelectContent>
                  {activeProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{project.name}</span>
                        {/* <span className="text-xs text-muted-foreground">
                          {project.description || 'No description'} • Priority: {project.priority.toLowerCase()}
                        </span> */}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.projectId && (
                <p className="text-sm text-red-500">{errors.projectId}</p>
              )}
            </>
          )}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="streamName">Stream Name</Label>
          <Input
            id="streamName"
            value={streamData.name}
            onChange={handleNameChange}
            placeholder="Enter stream name"
          />
          {errors.name && (
            <p className="text-sm text-red-500">{errors.name}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <Label>Change Manager</Label>
          {changeManagers.length === 0 ? (
            <div className="text-sm text-muted-foreground p-3 border rounded-md bg-muted/50">
              No active change managers found. Please create a change manager first.
            </div>
          ) : (
            <>
              <Select
                value={streamData.managerId}
                onValueChange={handleManagerChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a manager" />
                </SelectTrigger>
                <SelectContent>
                  {changeManagers.map((manager) => (
                    <SelectItem key={manager.id} value={manager.id}>
                      <div className="flex flex-col items-start">
                        <span className="font-medium">
                          {manager.firstName && manager.lastName 
                            ? `${manager.firstName} ${manager.lastName}` 
                            : manager.name
                          }
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {manager.email} • {manager.jobTitle || 'No title'}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.managerId && (
                <p className="text-sm text-red-500">{errors.managerId}</p>
              )}
            </>
          )}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="streamDescription">Details</Label>
          <Textarea
            id="streamDescription"
            value={streamData.description || ""}
            onChange={handleDescriptionChange}
            placeholder="Enter stream description"
            rows={3}
          />
        </div>
        
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Start Date</Label>
            <DatePicker
              date={streamData.startDate ? new Date(streamData.startDate) : undefined}
              setDate={(date) => handleDateChange('startDate', date)}
            />
            {errors.startDate && (
              <p className="text-sm text-red-500">{errors.startDate}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label>End Date</Label>
            <DatePicker
              date={streamData.endDate ? new Date(streamData.endDate) : undefined}
              setDate={(date) => handleDateChange('endDate', date)}
            />
            {errors.endDate && (
              <p className="text-sm text-red-500">{errors.endDate}</p>
            )}
          </div>
        </div>
        
        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={streamData.status}
            onValueChange={handleStatusChange}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="PAUSED">Paused</SelectItem>
              <SelectItem value="NON_ACTIVE">Non Active</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Summary section */}
        {streamData.projectId && streamData.managerId && streamData.name && (
          <div className="p-3 bg-muted/50 rounded-md">
            <h4 className="text-sm font-medium mb-1">Stream Summary</h4>
            <div className="text-xs text-muted-foreground space-y-1">
              {(() => {
                const selectedProject = activeProjects.find(p => p.id === streamData.projectId)
                const selectedManager = changeManagers.find(m => m.id === streamData.managerId)
                return (
                  <>
                    <div><strong>Project:</strong> {selectedProject?.name}</div>
                    <div><strong>Stream:</strong> {streamData.name}</div>
                    <div><strong>Manager:</strong> {
                      selectedManager ? (
                        selectedManager.firstName && selectedManager.lastName 
                          ? `${selectedManager.firstName} ${selectedManager.lastName}` 
                          : selectedManager.name
                      ) : 'Not selected'
                    }</div>
                    <div><strong>Status:</strong> {streamData.status.toLowerCase()}</div>
                  </>
                )
              })()}
            </div>
          </div>
        )}
      </div>
      
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          onClick={handleNext}
          disabled={activeProjects.length === 0 || changeManagers.length === 0}
        >
          Next Step
        </Button>
      </DialogFooter>
    </>
  )
}