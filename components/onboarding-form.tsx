"use client"

import * as React from "react"
import { StepIndicator } from "@/components/step-indicator"
import Step1Company from "@/components/onboarding/step-1-company"
import Step2Project from "@/components/onboarding/step-2-project"
import Step3Manager from "@/components/onboarding/step-3-manager"
import Step4Summary from "@/components/onboarding/step-4-summary"
import { OnboardingFormSkeleton } from "@/components/onboarding/skeleton-loader"
import { submitOnboarding, type OnboardingResponse } from "@/lib/services/onboarding"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

const steps = ["Company Details", "Add Project", "Add Change Manager", "Summary"]

export type OnboardingFormData = {
  // Company fields - aligned with Company model
  companyName: string
  sector: string // Changed from 'industry' to match schema
  description: string
  website: string
  companySize: "STARTUP" | "SMALL" | "MEDIUM" | "LARGE" | "ENTERPRISE" // Enum values from schema
  status: "ACTIVE" | "PAUSED" | "NON_ACTIVE" // Added status field from schema
  
  // Sales Person fields - aligned with SalesPerson model
  salesPerson: {
    firstName: string
    lastName: string
    email: string
    phoneNumber?: string
  }
  
  // Project fields - aligned with Project model
  project: {
    name: string
    description: string
    startDate?: Date
    endDate?: Date
    budget?: number // Changed from number to match Decimal in schema
    priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" // Enum values from schema
    status: "ACTIVE" | "PAUSED" | "NON_ACTIVE" // Changed from string to enum
  }
  
  // Change Manager fields - aligned with User model
  changeManager: {
    firstName: string
    lastName: string
    email: string
    jobTitle?: string
    department?: string
    phoneNumber?: string
    role: "EMPLOYEE" | "MANAGER" | "ADMIN" | "OWNER" // Added role field from schema
  }
}

const initialFormData: OnboardingFormData = {
  companyName: "",
  sector: "",
  description: "",
  website: "",
  companySize: "SMALL",
  status: "ACTIVE",
  salesPerson: {
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
  },
  project: {
    name: "",
    description: "",
    startDate: undefined,
    endDate: undefined,
    budget: undefined,
    priority: "MEDIUM",
    status: "ACTIVE",
  },
  changeManager: {
    firstName: "",
    lastName: "",
    email: "",
    jobTitle: "",
    department: "",
    phoneNumber: "",
    role: "MANAGER",
  },
}

export function OnboardingForm() {
  const [currentStep, setCurrentStep] = React.useState(1)
  const [formData, setFormData] = React.useState<OnboardingFormData>(initialFormData)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [submissionResult, setSubmissionResult] = React.useState<OnboardingResponse | null>(null)
  const router = useRouter()

  const updateForm = (data: Partial<OnboardingFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }))
  }

  const nextStep = () => setCurrentStep((prev) => (prev < steps.length ? prev + 1 : prev))
  const prevStep = () => setCurrentStep((prev) => (prev > 1 ? prev - 1 : prev))

  const handleSubmit = async () => {
    setIsSubmitting(true)
    
    try {
      // Option 1: Keep the original structure if your API expects OnboardingFormData format
      const result = await submitOnboarding(formData)
      
      // Option 2: If your API expects a transformed structure, update the submitOnboarding function
      // or create a separate type for the API payload and pass the transformed data
      /*
      const transformedData = {
        company: {
          name: formData.companyName,
          sector: formData.sector,
          description: formData.description,
          website: formData.website,
          companySize: formData.companySize,
          status: formData.status,
        },
        salesPerson: formData.salesPerson,
        project: {
          ...formData.project,
          startDate: formData.project.startDate?.toISOString(),
          endDate: formData.project.endDate?.toISOString(),
        },
        changeManager: {
          ...formData.changeManager,
          name: `${formData.changeManager.firstName} ${formData.changeManager.lastName}`.trim(),
        }
      }
      const result = await submitOnboarding(transformedData as any)
      */
      setSubmissionResult(result)

      if (result.success) {
        toast.success("Onboarding completed successfully!")
        console.log("🚀 Onboarding Data Processed:", result.data)
        
        // Redirect to dashboard or success page after a short delay
        setTimeout(() => {
          router.push("/dashboard")
        }, 2000)
      } else {
        toast.error(result.message || "Something went wrong")
        if (result.errors) {
          result.errors.forEach((error) => {
            toast.error(`${error.path.join(".")}: ${error.message}`)
          })
        }
      }
    } catch (error) {
      console.error("Submission error:", error)
      toast.error("An unexpected error occurred")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Show skeleton loader while submitting
  if (isSubmitting) {
    return (
      <div className="mx-auto max-w-4xl">
        <StepIndicator steps={steps} currentStep={currentStep} />
        <div className="mt-8">
          <OnboardingFormSkeleton />
          <div className="mt-4 text-center space-y-2">
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              <p className="text-sm text-muted-foreground">Processing your onboarding...</p>
            </div>
            <div className="text-xs text-muted-foreground">
              Creating company, project, and user accounts...
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show success message if submission was successful
  if (submissionResult?.success) {
    return (
      <div className="mx-auto max-w-4xl">
        <StepIndicator steps={steps} currentStep={currentStep} />
        <div className="mt-8">
          <div className="text-center space-y-4 p-8 bg-green-50 rounded-lg border border-green-200">
            <div className="text-6xl">🎉</div>
            <h2 className="text-2xl font-bold text-green-700">Onboarding Complete!</h2>
            <p className="text-green-600">
              Company "{formData.companyName}" has been successfully created with:
            </p>
            <div className="text-sm text-green-600 space-y-1">
              <p>✓ Project: {formData.project.name}</p>
              <p>✓ Change Manager: {formData.changeManager.firstName} {formData.changeManager.lastName}</p>
              <p>✓ Sales Contact: {formData.salesPerson.firstName} {formData.salesPerson.lastName}</p>
            </div>
            <div className="pt-4">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-500 mx-auto"></div>
              <p className="text-sm text-green-600 mt-2">
                Redirecting to dashboard...
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <StepIndicator steps={steps} currentStep={currentStep} />
      <div className="mt-8">
        {currentStep === 1 && (
          <Step1Company 
            formData={formData} 
            updateForm={updateForm} 
            nextStep={nextStep} 
          />
        )}
        {currentStep === 2 && (
          <Step2Project 
            formData={formData} 
            updateForm={updateForm} 
            nextStep={nextStep} 
            prevStep={prevStep} 
          />
        )}
        {currentStep === 3 && (
          <Step3Manager 
            formData={formData} 
            updateForm={updateForm} 
            nextStep={nextStep} 
            prevStep={prevStep} 
          />
        )}
        {currentStep === 4 && (
          <Step4Summary 
            formData={formData} 
            prevStep={prevStep} 
            handleSubmit={handleSubmit}
          />
        )}
      </div>
    </div>
  )
}