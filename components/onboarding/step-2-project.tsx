"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DatePicker } from "@/components/ui/date-picker"
import { cn } from "@/lib/utils"
import type { OnboardingFormData } from "../onboarding-form"

interface Step2Props {
  formData: OnboardingFormData
  updateForm: (data: Partial<OnboardingFormData>) => void
  nextStep: () => void
  prevStep: () => void
}

// Priority options from schema enum
const priorityOptions = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
]

// Status options from schema enum
const statusOptions = [
  { value: "ACTIVE", label: "Active" },
  { value: "PAUSED", label: "Paused" },
  { value: "NON_ACTIVE", label: "Non Active" },
]

export default function Step2Project({ formData, updateForm, nextStep, prevStep }: Step2Props) {
  const [errors, setErrors] = React.useState<any>({})

  const validate = () => {
    const newErrors: any = {}
    if (!formData.project.name) newErrors.projectName = "Project name is required."
    if (!formData.project.description) newErrors.projectDescription = "Project description is required."
    if (!formData.project.startDate) newErrors.startDate = "Start date is required."
    if (!formData.project.endDate) newErrors.endDate = "End date is required."
    
    // Validate end date is after start date
    if (formData.project.startDate && formData.project.endDate) {
      if (formData.project.endDate <= formData.project.startDate) {
        newErrors.endDate = "End date must be after start date."
      }
    }
    
    // Validate budget if provided
    if (formData.project.budget !== undefined && formData.project.budget < 0) {
      newErrors.budget = "Budget must be a positive number."
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validate()) {
      nextStep()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Step 2: Add Project</CardTitle>
        <CardDescription>Provide the details for the initial project.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="projectName">
            Project Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="projectName"
            value={formData.project.name}
            onChange={(e) => updateForm({ project: { ...formData.project, name: e.target.value } })}
            className={cn(errors.projectName && "border-red-500")}
            placeholder="Enter project name..."
          />
          {errors.projectName && <p className="text-sm text-red-500">{errors.projectName}</p>}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="projectDescription">
            Project Description <span className="text-red-500">*</span>
          </Label>
          <Textarea
            id="projectDescription"
            value={formData.project.description}
            onChange={(e) => updateForm({ project: { ...formData.project, description: e.target.value } })}
            className={cn(errors.projectDescription && "border-red-500")}
            placeholder="Describe the project goals, scope, and deliverables..."
            rows={4}
          />
          {errors.projectDescription && <p className="text-sm text-red-500">{errors.projectDescription}</p>}
        </div>
        
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="startDate">
              Start Date <span className="text-red-500">*</span>
            </Label>
            <DatePicker
              date={formData.project.startDate}
              setDate={(date) => updateForm({ project: { ...formData.project, startDate: date } })}
            />
            {errors.startDate && <p className="text-sm text-red-500">{errors.startDate}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="endDate">
              End Date <span className="text-red-500">*</span>
            </Label>
            <DatePicker
              date={formData.project.endDate}
              setDate={(date) => updateForm({ project: { ...formData.project, endDate: date } })}
            />
            {errors.endDate && <p className="text-sm text-red-500">{errors.endDate}</p>}
          </div>
        </div>
        
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="budget">Budget (Optional)</Label>
            <Input
              id="budget"
              type="number"
              min="0"
              step="0.01"
              value={formData.project.budget || ""}
              onChange={(e) => {
                const value = e.target.value === "" ? undefined : parseFloat(e.target.value)
                updateForm({ project: { ...formData.project, budget: value } })
              }}
              className={cn(errors.budget && "border-red-500")}
              placeholder="0.00"
            />
            {errors.budget && <p className="text-sm text-red-500">{errors.budget}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select
              value={formData.project.priority}
              onValueChange={(value: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL") => 
                updateForm({ project: { ...formData.project, priority: value } })
              }
            >
              <SelectTrigger id="priority">
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                {priorityOptions.map((priority) => (
                  <SelectItem key={priority.value} value={priority.value}>
                    {priority.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="projectStatus">Status</Label>
            <Select
              value={formData.project.status}
              onValueChange={(value: "ACTIVE" | "PAUSED" | "NON_ACTIVE") => 
                updateForm({ project: { ...formData.project, status: value } })
              }
            >
              <SelectTrigger id="projectStatus">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="justify-between">
        <Button variant="outline" onClick={prevStep}>
          Previous Step
        </Button>
        <Button onClick={handleNext}>Next Step</Button>
      </CardFooter>
    </Card>
  )
}