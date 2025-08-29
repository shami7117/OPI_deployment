"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { DialogDescription, DialogFooter } from "@/components/ui/dialog"
import type { NewProjectData } from "../create-project-dialog"

interface Step1Props {
  projectData: NewProjectData
  setProjectData: React.Dispatch<React.SetStateAction<NewProjectData>>
  nextStep: () => void
  onCancel: () => void
}

export default function Step1Details({ projectData, setProjectData, nextStep, onCancel }: Step1Props) {
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const validate = () => {
    const newErrors: Record<string, string> = {}
    
    if (!projectData.name?.trim()) {
      newErrors.name = "Project name is required."
    }
    
    if (!projectData.description?.trim()) {
      newErrors.description = "Description is required."
    }
    
    if (!projectData.startDate) {
      newErrors.startDate = "Start date is required."
    }
    
    if (!projectData.endDate) {
      newErrors.endDate = "End date is required."
    }
    
    // Validate that end date is after start date
    if (projectData.startDate && projectData.endDate) {
      const startDate = new Date(projectData.startDate)
      const endDate = new Date(projectData.endDate)
      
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
      setProjectData({ 
        ...projectData, 
        [field]: date.toISOString() 
      })
    }
  }

  return (
    <>
      <DialogDescription>Step 1 of 2: Enter the details for the new project.</DialogDescription>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="projectName">Project Name</Label>
          <Input
            id="projectName"
            value={projectData.name}
            onChange={(e) => setProjectData({ ...projectData, name: e.target.value })}
            placeholder="Enter project name"
          />
          {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="projectDescription">Description</Label>
          <Textarea
            id="projectDescription"
            value={projectData.description || ""}
            onChange={(e) => setProjectData({ ...projectData, description: e.target.value })}
            placeholder="Enter project description"
            rows={3}
          />
          {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
        </div>
        
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Start Date</Label>
            <DatePicker
              date={new Date(projectData.startDate)}
              setDate={(date) => handleDateChange('startDate', date)}
            />
            {errors.startDate && <p className="text-sm text-red-500">{errors.startDate}</p>}
          </div>
          <div className="space-y-2">
            <Label>End Date</Label>
            <DatePicker
              date={new Date(projectData.endDate)}
              setDate={(date) => handleDateChange('endDate', date)}
            />
            {errors.endDate && <p className="text-sm text-red-500">{errors.endDate}</p>}
          </div>
        </div>
        
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={projectData.status}
              onValueChange={(value) => setProjectData({ ...projectData, status: value as any })}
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
          
          <div className="space-y-2">
            <Label>Priority</Label>
            <Select
              value={projectData.priority || "MEDIUM"}
              onValueChange={(value) => setProjectData({ ...projectData, priority: value as any })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="LOW">Low</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="HIGH">High</SelectItem>
                <SelectItem value="CRITICAL">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="budget">Budget (Optional)</Label>
          <Input
            id="budget"
            type="number"
            min="0"
            step="0.01"
            value={projectData.budget || ""}
            onChange={(e) => {
              const value = e.target.value
              setProjectData({ 
                ...projectData, 
                budget: value ? parseFloat(value) : undefined 
              })
            }}
            placeholder="Enter budget amount"
          />
        </div>
      </div>
      
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={handleNext}>Next Step</Button>
      </DialogFooter>
    </>
  )
}