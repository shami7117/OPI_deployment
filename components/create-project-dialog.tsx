"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useCompanyApi, type Company } from "@/hooks/use-company-api"
import Step1Details from "./create-project/step-1-details"
import Step2Manager from "./create-project/step-2-manager"

interface CreateProjectDialogProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  organisation: Company
}

export type NewProjectData = {
  name: string
  description?: string
  startDate: string
  endDate: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  objectives?: string[]
  budget?: number
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
}

export type NewManagerData = {
  firstName: string
  lastName: string
  email: string
  jobTitle?: string
  department?: string
}

const initialProjectData: NewProjectData = {
  name: "",
  description: "",
  startDate: new Date().toISOString(),
  endDate: new Date(new Date().setMonth(new Date().getMonth() + 6)).toISOString(),
  status: "ACTIVE",
  objectives: [],
  priority: "MEDIUM",
}

const initialManagerData: NewManagerData = {
  firstName: "",
  lastName: "",
  email: "",
  jobTitle: "",
  department: "",
}

export function CreateProjectDialog({ isOpen, onOpenChange, organisation }: CreateProjectDialogProps) {
  const { useCreateProject } = useCompanyApi(organisation.slug)
  const createProjectMutation = useCreateProject()
  
  const [currentStep, setCurrentStep] = React.useState(1)
  const [projectData, setProjectData] = React.useState<NewProjectData>(initialProjectData)
  const [managerId, setManagerId] = React.useState<string | null>(null)
  const [newManagerData, setNewManagerData] = React.useState<NewManagerData>(initialManagerData)

  const resetState = () => {
    setCurrentStep(1)
    setProjectData(initialProjectData)
    setManagerId(null)
    setNewManagerData(initialManagerData)
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      resetState()
    }
    onOpenChange(open)
  }

  const nextStep = () => setCurrentStep((prev) => prev + 1)
  const prevStep = () => setCurrentStep((prev) => prev - 1)

  const handleCreateProject = async () => {
    try {
      // Prepare the payload
      const projectPayload: any = {
        ...projectData,
      }

      // Only include managerId if we have one
      if (managerId) {
        projectPayload.managerId = managerId
      }

      // Only include newManager if we don't have a managerId and have new manager data
      if (!managerId && newManagerData.firstName && newManagerData.lastName && newManagerData.email) {
        projectPayload.newManager = {
          firstName: newManagerData.firstName.trim(),
          lastName: newManagerData.lastName.trim(),
          email: newManagerData.email.trim(),
          jobTitle: newManagerData.jobTitle?.trim() || undefined,
          department: newManagerData.department?.trim() || undefined,
        }
      }

      await createProjectMutation.mutateAsync(projectPayload)
      handleOpenChange(false)
    } catch (error) {
      console.error('Error creating project:', error)
      // Error is handled by the mutation hook with toast notifications
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Project</DialogTitle>
        </DialogHeader>
        
        {currentStep === 1 && (
          <Step1Details
            projectData={projectData}
            setProjectData={setProjectData}
            nextStep={nextStep}
            onCancel={() => handleOpenChange(false)}
          />
        )}
        
        {currentStep === 2 && (
          <Step2Manager
            organisation={organisation}
            managerId={managerId}
            setManagerId={setManagerId}
            newManagerData={newManagerData}
            setNewManagerData={setNewManagerData}
            prevStep={prevStep}
            onCreate={handleCreateProject}
            isLoading={createProjectMutation.isPending}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}