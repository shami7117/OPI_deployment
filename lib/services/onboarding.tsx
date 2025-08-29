// lib/services/onboarding.ts
import type { OnboardingFormData } from "@/components/onboarding-form"

export interface OnboardingResponse {
  success: boolean
  message: string
  data?: {
    company: {
      id: string
      name: string
      sector: string // Changed from industry
      description: string
      website: string
      companySize: string
      status: string
      slug: string
    }
    salesPerson: {
      id: string
      firstName: string
      lastName: string
      email: string
      phoneNumber?: string
    }
    changeManager: {
      id: string
      name: string
      email: string
      firstName: string
      lastName: string
      role: string
      jobTitle?: string
      department?: string
    }
    project: {
      id: string
      name: string
      description: string
      startDate: string
      endDate: string
      status: string
      priority: string
      budget?: number
    }
  }
  errors?: Array<{
    path: string[]
    message: string
  }>
}

// Transform frontend form data to API format
const transformFormDataForAPI = (formData: OnboardingFormData) => {
  return {
    // Company data
    companyName: formData.companyName,
    sector: formData.sector, // Changed from industry
    description: formData.description,
    website: formData.website,
    companySize: formData.companySize,
    status: formData.status, // Changed from companyStatus
    
    // Sales person data
    salesPerson: {
      firstName: formData.salesPerson.firstName,
      lastName: formData.salesPerson.lastName,
      email: formData.salesPerson.email,
      phoneNumber: formData.salesPerson.phoneNumber,
    },
    
    // Project data
    project: {
      name: formData.project.name,
      description: formData.project.description,
      startDate: formData.project.startDate?.toISOString(),
      endDate: formData.project.endDate?.toISOString(),
      status: formData.project.status,
      priority: formData.project.priority,
      budget: formData.project.budget,
    },
    
    // Change manager data
    changeManager: {
      firstName: formData.changeManager.firstName,
      lastName: formData.changeManager.lastName,
      email: formData.changeManager.email,
      role: formData.changeManager.role,
      jobTitle: formData.changeManager.jobTitle,
      department: formData.changeManager.department,
      phoneNumber: formData.changeManager.phoneNumber,
    },
  }
}

export const submitOnboarding = async (formData: OnboardingFormData): Promise<OnboardingResponse> => {
  try {
    const apiData = transformFormDataForAPI(formData)
    
    const response = await fetch('/api/onboarding', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(apiData),
    })

    const result = await response.json()

    if (!response.ok) {
      return {
        success: false,
        message: result.message || 'Something went wrong',
        errors: result.errors,
      }
    }

    return result
  } catch (error) {
    console.error('Onboarding submission error:', error)
    return {
      success: false,
      message: 'Network error. Please try again.',
    }
  }
}

// Check if email already exists
export const checkEmailExists = async (email: string): Promise<boolean> => {
  try {
    const response = await fetch(`/api/users/check-email?email=${encodeURIComponent(email)}`)
    const result = await response.json()
    return result.exists
  } catch (error) {
    console.error('Error checking email:', error)
    return false
  }
}