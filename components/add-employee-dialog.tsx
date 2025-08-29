"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useCompanyApi, type Company } from "@/hooks/use-company-api"
import Step1SelectStream from "./add-employee/step-1-select-stream"
import Step2SelectEmployee from "./add-employee/step-2-select-employee"

interface AddEmployeeDialogProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  organisation: Company
}

export type NewEmployeeData = {
  firstName: string
  lastName: string
  email: string
  jobTitle?: string
  department?: string
  phoneNumber?: string
  role?: "EMPLOYEE" | "MANAGER" | "ADMIN" | "OWNER"
}

const initialNewEmployeeData: NewEmployeeData = {
  firstName: "",
  lastName: "",
  email: "",
  jobTitle: "",
  department: "",
  phoneNumber: "",
  role: "EMPLOYEE",
}

export function AddEmployeeDialog({ isOpen, onOpenChange, organisation }: AddEmployeeDialogProps) {
  const {
    useProjectsQuery,
    useStreamsQuery,
    useEmployeesQuery,
    useCreateEmployee,
    useAddEmployeeToStream,
  } = useCompanyApi(organisation.slug)

  const [currentStep, setCurrentStep] = React.useState(1)
  const [selectedProjectId, setSelectedProjectId] = React.useState<string | null>(null)
  const [selectedStreamId, setSelectedStreamId] = React.useState<string | null>(null)
  const [selectedEmployeeId, setSelectedEmployeeId] = React.useState<string | null>(null)
  const [newEmployeeData, setNewEmployeeData] = React.useState<NewEmployeeData>(initialNewEmployeeData)

  // Queries
  const { data: projectsData, isLoading: isLoadingProjects, error: projectsError } = useProjectsQuery()
  const { data: streamsData, isLoading: isLoadingStreams, error: streamsError } = useStreamsQuery()
  const { data: employeesData, isLoading: isLoadingEmployees, error: employeesError } = useEmployeesQuery()

  // Mutations
  const createEmployeeMutation = useCreateEmployee()
  const addEmployeeToStreamMutation = useAddEmployeeToStream()

  const projects = projectsData?.projects?.filter((p) => p.status === "ACTIVE") || []
  const streams = streamsData?.streams?.filter((s) => s.status === "ACTIVE") || []
  const employees = employeesData?.employees?.filter((e) => e.status === "ACTIVE") || []

  const resetState = () => {
    setCurrentStep(1)
    setSelectedProjectId(null)
    setSelectedStreamId(null)
    setSelectedEmployeeId(null)
    setNewEmployeeData(initialNewEmployeeData)
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) resetState()
    onOpenChange(open)
  }

  const nextStep = () => setCurrentStep((prev) => prev + 1)
  const prevStep = () => setCurrentStep((prev) => prev - 1)

  const handleAddEmployee = async (isNew: boolean) => {
    if (!selectedStreamId) return

    try {
      let employeeIdToAdd = selectedEmployeeId

      if (isNew) {
        // Create new employee and add to stream
        const newEmployee = await createEmployeeMutation.mutateAsync({
          ...newEmployeeData,
          streamId: selectedStreamId,
        })
        employeeIdToAdd = newEmployee.employee.id
      } else if (employeeIdToAdd) {
        // Add existing employee to stream
        await addEmployeeToStreamMutation.mutateAsync({
          streamId: selectedStreamId,
          employeeId: employeeIdToAdd,
        })
      }

      handleOpenChange(false)
    } catch (error) {
      console.error("Error adding employee:", error)
      // Errors are handled by mutation hooks with toast notifications
    }
  }

  const isLoading =
    createEmployeeMutation.isPending || 
    addEmployeeToStreamMutation.isPending || 
    isLoadingProjects || 
    isLoadingStreams || 
    isLoadingEmployees

  // Handle error states
  if (projectsError || streamsError || employeesError) {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="w-[95vw] max-w-2xl max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Employee to Stream</DialogTitle>
          </DialogHeader>
          <div className="p-4 border border-red-200 rounded-md bg-red-50">
            <p className="text-sm text-red-600">
              Failed to load required data. Please try again.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[95vw] max-w-2xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Employee to Stream</DialogTitle>
        </DialogHeader>

        {currentStep === 1 && (
          <Step1SelectStream
            projects={projects}
            streams={streams}
            projectId={selectedProjectId}
            setProjectId={setSelectedProjectId}
            streamId={selectedStreamId}
            setStreamId={setSelectedStreamId}
            nextStep={nextStep}
            onCancel={() => handleOpenChange(false)}
            isLoading={isLoadingProjects || isLoadingStreams}
          />
        )}

        {currentStep === 2 && selectedStreamId && (
          <Step2SelectEmployee
            streamId={selectedStreamId}
            stream={streams.find((s) => s.id === selectedStreamId)}
            employees={employees}
            selectedEmployeeId={selectedEmployeeId}
            setSelectedEmployeeId={setSelectedEmployeeId}
            newEmployeeData={newEmployeeData}
            setNewEmployeeData={setNewEmployeeData}
            prevStep={prevStep}
            onAddEmployee={handleAddEmployee}
            isLoading={isLoading}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}