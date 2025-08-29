"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Loader2 } from "lucide-react"
import { useCompanyApi, type Company } from "@/hooks/use-company-api"
import type { NewManagerData } from "../create-project-dialog"

interface Step2Props {
  organisation: Company
  managerId: string | null
  setManagerId: (id: string | null) => void
  newManagerData: NewManagerData
  setNewManagerData: React.Dispatch<React.SetStateAction<NewManagerData>>
  prevStep: () => void
  onCreate: () => void
  isLoading: boolean
}

export default function Step2Manager({
  organisation,
  managerId,
  setManagerId,
  newManagerData,
  setNewManagerData,
  prevStep,
  onCreate,
  isLoading
}: Step2Props) {
  const [mode, setMode] = React.useState<"select" | "create">("select")
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const { useEmployeesQuery } = useCompanyApi(organisation.slug)
  
  // Fetch change managers with proper loading and error states
  const { 
    data: employeesData, 
    isLoading: isLoadingManagers,
    error: managersError
  } = useEmployeesQuery('CHANGE_MANAGER')

  const changeManagers = employeesData?.employees?.filter(
    (e) => e.status === 'ACTIVE'
  ) || []

  const validate = () => {
    const newErrors: Record<string, string> = {}
    
    if (mode === "select" && !managerId && changeManagers.length > 0) {
      newErrors.managerId = "Please select a change manager."
    }
    
    if (mode === "create") {
      if (!newManagerData.firstName.trim()) {
        newErrors.firstName = "First name is required."
      }
      if (!newManagerData.lastName.trim()) {
        newErrors.lastName = "Last name is required."
      }
      if (!newManagerData.email.trim()) {
        newErrors.email = "Email is required."
      } else if (!/\S+@\S+\.\S+/.test(newManagerData.email)) {
        newErrors.email = "Please enter a valid email address."
      }
      
      // Check if email already exists
      if (newManagerData.email && changeManagers.some(manager => manager.email === newManagerData.email)) {
        newErrors.email = "A manager with this email already exists."
      }
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleCreate = () => {
    if (validate()) {
      onCreate()
    }
  }

  const handleModeSwitch = () => {
    const newMode = mode === "select" ? "create" : "select"
    setMode(newMode)
    setManagerId(null) // Clear selection when switching mode
    setErrors({})
    
    // Reset new manager data when switching to select mode
    if (newMode === "select") {
      setNewManagerData({
        firstName: "",
        lastName: "",
        email: "",
        jobTitle: "",
        department: "",
      })
    }
  }

  const handleManagerSelect = (value: string) => {
    setManagerId(value)
    setErrors(prev => ({ ...prev, managerId: '' }))
  }

  if (isLoadingManagers) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading change managers...</span>
      </div>
    )
  }

  if (managersError) {
    return (
      <div className="p-4 border border-red-200 rounded-md bg-red-50">
        <p className="text-sm text-red-600">
          Failed to load change managers. Please try again.
        </p>
      </div>
    )
  }

  return (
    <>
      <DialogDescription>
        Step 2 of 2: Assign a change manager to the project.
      </DialogDescription>
      
      <div className="space-y-4 py-4">
        {mode === "select" ? (
          <div className="space-y-2">
            <Label>Select Existing Manager</Label>
            {changeManagers.length === 0 ? (
              <div className="text-sm text-muted-foreground p-3 border rounded-md bg-muted/50">
                No existing change managers found. Please create a new one below.
              </div>
            ) : (
              <>
                <Select value={managerId || ""} onValueChange={handleManagerSelect}>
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
                            {manager.email} • {manager.jobTitle || 'No title'} • {manager.department || 'No department'}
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
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={newManagerData.firstName}
                  onChange={(e) => setNewManagerData({ 
                    ...newManagerData, 
                    firstName: e.target.value 
                  })}
                  placeholder="Enter first name"
                  disabled={isLoading}
                />
                {errors.firstName && (
                  <p className="text-sm text-red-500">{errors.firstName}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={newManagerData.lastName}
                  onChange={(e) => setNewManagerData({ 
                    ...newManagerData, 
                    lastName: e.target.value 
                  })}
                  placeholder="Enter last name"
                  disabled={isLoading}
                />
                {errors.lastName && (
                  <p className="text-sm text-red-500">{errors.lastName}</p>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="managerEmail">Email *</Label>
              <Input
                id="managerEmail"
                type="email"
                value={newManagerData.email}
                onChange={(e) => setNewManagerData({ 
                  ...newManagerData, 
                  email: e.target.value 
                })}
                placeholder="Enter email address"
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="jobTitle">Job Title</Label>
              <Input
                id="jobTitle"
                value={newManagerData.jobTitle}
                onChange={(e) => setNewManagerData({ 
                  ...newManagerData, 
                  jobTitle: e.target.value 
                })}
                placeholder="Enter job title"
                disabled={isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={newManagerData.department}
                onChange={(e) => setNewManagerData({ 
                  ...newManagerData, 
                  department: e.target.value 
                })}
                placeholder="Enter department"
                disabled={isLoading}
              />
            </div>
          </div>
        )}
        
        <Separator />
        
        <Button
          variant="link"
          className="p-0 h-auto"
          onClick={handleModeSwitch}
          disabled={isLoading}
        >
          {mode === "select" 
            ? "Or, add a new change manager" 
            : "Or, select an existing manager"
          }
        </Button>

        {/* Show selected manager summary */}
        {mode === "select" && managerId && (
          <div className="p-3 bg-muted/50 rounded-md">
            <h4 className="text-sm font-medium mb-1">Selected Manager</h4>
            {(() => {
              const selectedManager = changeManagers.find(m => m.id === managerId)
              return selectedManager ? (
                <div className="text-xs text-muted-foreground space-y-1">
                  <div>
                    <strong>Name:</strong> {
                      selectedManager.firstName && selectedManager.lastName 
                        ? `${selectedManager.firstName} ${selectedManager.lastName}` 
                        : selectedManager.name
                    }
                  </div>
                  <div><strong>Email:</strong> {selectedManager.email}</div>
                  <div><strong>Title:</strong> {selectedManager.jobTitle || 'Not specified'}</div>
                  <div><strong>Department:</strong> {selectedManager.department || 'Not specified'}</div>
                </div>
              ) : null
            })()}
          </div>
        )}
      </div>
      
      <DialogFooter>
        <Button 
          variant="outline" 
          onClick={prevStep} 
          disabled={isLoading}
        >
          Previous Step
        </Button>
        <Button 
          onClick={handleCreate} 
          disabled={isLoading || (mode === "select" && changeManagers.length === 0 && !managerId)}
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isLoading ? "Creating..." : "Create Project"}
        </Button>
      </DialogFooter>
    </>
  )
}