"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Loader2, AlertCircle, UserPlus, Users } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { User, Stream } from "@/hooks/use-company-api"
import type { NewEmployeeData } from "../add-employee-dialog"

interface Step2Props {
  streamId: string
  stream?: Stream
  employees: User[]
  selectedEmployeeId: string | null
  setSelectedEmployeeId: (id: string | null) => void
  newEmployeeData: NewEmployeeData
  setNewEmployeeData: React.Dispatch<React.SetStateAction<NewEmployeeData>>
  prevStep: () => void
  onAddEmployee: (isNew: boolean) => void
  isLoading?: boolean
}

export default function Step2SelectEmployee({
  streamId,
  stream,
  employees,
  selectedEmployeeId,
  setSelectedEmployeeId,
  newEmployeeData,
  setNewEmployeeData,
  prevStep,
  onAddEmployee,
  isLoading = false,
}: Step2Props) {
  const [mode, setMode] = React.useState<"select" | "create">("select")
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  // Filter employees who are not already members of this stream
  const eligibleEmployees = React.useMemo(() => {
    if (!stream) return employees
    const streamMemberIds = stream.members?.map(member => member.user.id) || []
    return employees.filter(employee => !streamMemberIds.includes(employee.id))
  }, [employees, stream])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (mode === "select" && !selectedEmployeeId) {
      newErrors.employeeId = "Please select an employee."
    }
    
    if (mode === "create") {
      if (!newEmployeeData.firstName?.trim()) {
        newErrors.firstName = "First name is required."
      }
      if (!newEmployeeData.lastName?.trim()) {
        newErrors.lastName = "Last name is required."
      }
      if (!newEmployeeData.email?.trim()) {
        newErrors.email = "Email is required."
      } else if (!/\S+@\S+\.\S+/.test(newEmployeeData.email)) {
        newErrors.email = "Please enter a valid email address."
      }
      // Check if email already exists
      if (newEmployeeData.email && employees.some(emp => emp.email === newEmployeeData.email)) {
        newErrors.email = "An employee with this email already exists."
      }
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleAdd = () => {
    if (validateForm()) {
      onAddEmployee(mode === "create")
    }
  }

  const handleModeSwitch = () => {
    const newMode = mode === "select" ? "create" : "select"
    setMode(newMode)
    setSelectedEmployeeId(null)
    setErrors({})
    
    // Reset new employee data when switching to select mode
    if (newMode === "select") {
      setNewEmployeeData({
        firstName: "",
        lastName: "",
        email: "",
        jobTitle: "",
        department: "",
        phoneNumber: "",
        role: "EMPLOYEE",
      })
    }
  }

  const handleEmployeeSelect = (value: string) => {
    setSelectedEmployeeId(value)
    setErrors(prev => ({ ...prev, employeeId: '' }))
  }

  const handleFieldChange = (field: keyof NewEmployeeData, value: string) => {
    setNewEmployeeData(prev => ({ 
      ...prev, 
      [field]: value 
    }))
    // Clear field-specific errors
    setErrors(prev => ({ ...prev, [field]: '' }))
  }

  return (
    <>
      <DialogDescription>
        Step 2 of 2: Select an existing employee or create a new one.
      </DialogDescription>
      
      <div className="space-y-4 py-4">
        {mode === "select" ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <Label>Select Existing Employee</Label>
            </div>
            {eligibleEmployees.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {employees.length === 0 
                    ? "No employees found in your company." 
                    : "All employees are already members of this stream."
                  }
                </AlertDescription>
              </Alert>
            ) : (
              <>
                <Select 
                  value={selectedEmployeeId || ""} 
                  onValueChange={handleEmployeeSelect}
                  disabled={isLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {eligibleEmployees.map((employee) => (
                      <SelectItem key={employee.id} value={employee.id}>
                        <div className="flex flex-col items-start">
                          <span className="font-medium">
                            {employee.firstName && employee.lastName
                              ? `${employee.firstName} ${employee.lastName}`
                              : employee.name
                            }
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {employee.email} • {employee.jobTitle || 'No title'} • {employee.role.toLowerCase()}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.employeeId && (
                  <p className="text-sm text-red-500">{errors.employeeId}</p>
                )}
              </>
            )}

            {/* Show selected employee summary */}
            {selectedEmployeeId && (
              <div className="p-3 bg-green-50 rounded-md border border-green-200">
                <h4 className="text-sm font-medium mb-1 text-green-900">Selected Employee</h4>
                {(() => {
                  const selectedEmployee = eligibleEmployees.find(e => e.id === selectedEmployeeId)
                  return selectedEmployee ? (
                    <div className="text-xs text-green-700 space-y-1">
                      <div>
                        <strong>Name:</strong> {
                          selectedEmployee.firstName && selectedEmployee.lastName
                            ? `${selectedEmployee.firstName} ${selectedEmployee.lastName}`
                            : selectedEmployee.name
                        }
                      </div>
                      <div><strong>Email:</strong> {selectedEmployee.email}</div>
                      <div><strong>Title:</strong> {selectedEmployee.jobTitle || 'Not specified'}</div>
                      <div><strong>Role:</strong> {selectedEmployee.role.toLowerCase()}</div>
                    </div>
                  ) : null
                })()}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              <Label>Create New Employee</Label>
            </div>
            
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={newEmployeeData.firstName}
                  onChange={(e) => handleFieldChange('firstName', e.target.value)}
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
                  value={newEmployeeData.lastName}
                  onChange={(e) => handleFieldChange('lastName', e.target.value)}
                  placeholder="Enter last name"
                  disabled={isLoading}
                />
                {errors.lastName && (
                  <p className="text-sm text-red-500">{errors.lastName}</p>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="employeeEmail">Email *</Label>
              <Input
                id="employeeEmail"
                type="email"
                value={newEmployeeData.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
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
                value={newEmployeeData.jobTitle || ""}
                onChange={(e) => handleFieldChange('jobTitle', e.target.value)}
                placeholder="Enter job title"
                disabled={isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={newEmployeeData.department || ""}
                onChange={(e) => handleFieldChange('department', e.target.value)}
                placeholder="Enter department"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                value={newEmployeeData.phoneNumber || ""}
                onChange={(e) => handleFieldChange('phoneNumber', e.target.value)}
                placeholder="Enter phone number"
                disabled={isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={newEmployeeData.role || "EMPLOYEE"}
                onValueChange={(value) => handleFieldChange('role', value)}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EMPLOYEE">Employee</SelectItem>
                  <SelectItem value="MANAGER">Manager</SelectItem>
                </SelectContent>
              </Select>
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
            ? "Or, create a new employee" 
            : "Or, select an existing employee"
          }
        </Button>

        {/* Stream Information */}
        {stream && (
          <div className="p-3 bg-muted/50 rounded-md">
            <h4 className="text-sm font-medium mb-1">Stream Information</h4>
            <div className="text-xs text-muted-foreground space-y-1">
              <div><strong>Stream:</strong> {stream.name}</div>
              <div><strong>Project:</strong> {stream.project.name}</div>
              <div><strong>Manager:</strong> {stream.manager.firstName} {stream.manager.lastName}</div>
              <div><strong>Current Members:</strong> {stream._count?.members || 0}</div>
              <div><strong>Email Frequency:</strong> {stream.emailFrequency.replace(/_/g, ' ').toLowerCase()}</div>
            </div>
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
          onClick={handleAdd}
          disabled={isLoading || (mode === "select" && eligibleEmployees.length === 0)}
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isLoading ? 'Adding...' : 'Add Employee'}
        </Button>
      </DialogFooter>
    </>
  )
}