"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { checkEmailExists } from "@/lib/services/onboarding"
import type { OnboardingFormData } from "../onboarding-form"

interface Step3Props {
  formData: OnboardingFormData
  updateForm: (data: Partial<OnboardingFormData>) => void
  nextStep: () => void
  prevStep: () => void
}

export default function Step3Manager({ formData, updateForm, nextStep, prevStep }: Step3Props) {
  const [errors, setErrors] = React.useState<any>({})
  const [emailCheckState, setEmailCheckState] = React.useState<{
    isChecking: boolean
    emailExists: boolean
    lastCheckedEmail: string
  }>({
    isChecking: false,
    emailExists: false,
    lastCheckedEmail: ""
  })

  // Set default role to MANAGER on component mount
  React.useEffect(() => {
    if (!formData.changeManager.role) {
      updateForm({ 
        changeManager: { ...formData.changeManager, role: "MANAGER" } 
      })
    }
  }, [])

  // Debounced email check
  React.useEffect(() => {
    const timeoutId = setTimeout(async () => {
      if (
        formData.changeManager.email &&
        formData.changeManager.email !== emailCheckState.lastCheckedEmail &&
        /\S+@\S+\.\S+/.test(formData.changeManager.email)
      ) {
        setEmailCheckState(prev => ({ ...prev, isChecking: true }))
        
        try {
          const exists = await checkEmailExists(formData.changeManager.email)
          setEmailCheckState({
            isChecking: false,
            emailExists: exists,
            lastCheckedEmail: formData.changeManager.email
          })
        } catch (error) {
          setEmailCheckState(prev => ({ ...prev, isChecking: false }))
        }
      }
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [formData.changeManager.email, emailCheckState.lastCheckedEmail])

  const validate = () => {
    const newErrors: any = {}
    
    if (!formData.changeManager.firstName) newErrors.managerFirstName = "First name is required."
    if (!formData.changeManager.lastName) newErrors.managerLastName = "Last name is required."
    
    if (!formData.changeManager.email) {
      newErrors.managerEmail = "Email is required."
    } else if (!/\S+@\S+\.\S+/.test(formData.changeManager.email)) {
      newErrors.managerEmail = "Please enter a valid email address."
    } else if (emailCheckState.emailExists) {
      newErrors.managerEmail = "This email is already registered."
    }
    
    // Validate phone number format if provided
    if (formData.changeManager.phoneNumber && 
        !/^[\+]?[1-9][\d]{0,15}$/.test(formData.changeManager.phoneNumber.replace(/[-\s\(\)]/g, ''))) {
      newErrors.managerPhoneNumber = "Please enter a valid phone number."
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validate()) {
      nextStep()
    }
  }

  const getEmailIcon = () => {
    if (emailCheckState.isChecking) {
      return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
    }
    if (formData.changeManager.email && /\S+@\S+\.\S+/.test(formData.changeManager.email)) {
      if (emailCheckState.emailExists) {
        return <AlertCircle className="h-4 w-4 text-red-500" />
      }
      return <CheckCircle className="h-4 w-4 text-green-500" />
    }
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Step 3: Add Change Manager</CardTitle>
        <CardDescription>Enter the details for the primary contact and project manager.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="managerFirstName">
              First Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="managerFirstName"
              value={formData.changeManager.firstName}
              onChange={(e) => updateForm({ 
                changeManager: { ...formData.changeManager, firstName: e.target.value } 
              })}
              className={cn(errors.managerFirstName && "border-red-500")}
              placeholder="Enter first name"
            />
            {errors.managerFirstName && <p className="text-sm text-red-500">{errors.managerFirstName}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="managerLastName">
              Last Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="managerLastName"
              value={formData.changeManager.lastName}
              onChange={(e) => updateForm({ 
                changeManager: { ...formData.changeManager, lastName: e.target.value } 
              })}
              className={cn(errors.managerLastName && "border-red-500")}
              placeholder="Enter last name"
            />
            {errors.managerLastName && <p className="text-sm text-red-500">{errors.managerLastName}</p>}
          </div>
          
          <div className="col-span-1 md:col-span-2 space-y-2">
            <Label htmlFor="managerEmail">
              Email <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                id="managerEmail"
                type="email"
                value={formData.changeManager.email}
                onChange={(e) => updateForm({ 
                  changeManager: { ...formData.changeManager, email: e.target.value } 
                })}
                className={cn(
                  "pr-10",
                  errors.managerEmail && "border-red-500",
                  emailCheckState.emailExists && "border-red-500"
                )}
                placeholder="manager@example.com"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                {getEmailIcon()}
              </div>
            </div>
            {errors.managerEmail && <p className="text-sm text-red-500">{errors.managerEmail}</p>}
            {emailCheckState.emailExists && (
              <p className="text-sm text-red-500">This email is already registered in the system.</p>
            )}
            {formData.changeManager.email && 
             /\S+@\S+\.\S+/.test(formData.changeManager.email) && 
             !emailCheckState.emailExists && 
             !emailCheckState.isChecking && (
              <p className="text-sm text-green-600">Email is available.</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="jobTitle">Job Title</Label>
            <Input
              id="jobTitle"
              value={formData.changeManager.jobTitle || ""}
              onChange={(e) => updateForm({ 
                changeManager: { ...formData.changeManager, jobTitle: e.target.value } 
              })}
              placeholder="e.g., Project Manager, Director"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <Input
              id="department"
              value={formData.changeManager.department || ""}
              onChange={(e) => updateForm({ 
                changeManager: { ...formData.changeManager, department: e.target.value } 
              })}
              placeholder="e.g., Operations, IT, HR"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input
              id="phoneNumber"
              value={formData.changeManager.phoneNumber || ""}
              onChange={(e) => updateForm({ 
                changeManager: { ...formData.changeManager, phoneNumber: e.target.value } 
              })}
              className={cn(errors.managerPhoneNumber && "border-red-500")}
              placeholder="+1 (555) 123-4567"
            />
            {errors.managerPhoneNumber && (
              <p className="text-sm text-red-500">{errors.managerPhoneNumber}</p>
            )}
          </div>
        </div>
        
        <div className="rounded-lg bg-blue-50 p-4 border border-blue-200">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Manager Permissions</h4>
          <p className="text-sm text-blue-700">
            This person will be assigned as the project manager and will have access to:
          </p>
          <ul className="mt-2 text-sm text-blue-700 list-disc list-inside space-y-1">
            <li>Project management and oversight</li>
            <li>Team member invitation and management</li>
            <li>Stream creation and configuration</li>
            <li>Reporting and analytics access</li>
          </ul>
        </div>
      </CardContent>
      
      <CardFooter className="justify-between">
        <Button variant="outline" onClick={prevStep}>
          Previous Step
        </Button>
        <Button onClick={handleNext} disabled={emailCheckState.isChecking}>
          Review Summary
        </Button>
      </CardFooter>
    </Card>
  )
}