"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { OnboardingFormData } from "../onboarding-form"

interface Step1Props {
  formData: OnboardingFormData
  updateForm: (data: Partial<OnboardingFormData>) => void
  nextStep: () => void
}

// Updated to match schema field name 'sector'
const companySectors = [
  "Technology",
  "Healthcare",
  "Finance",
  "Retail",
  "Manufacturing",
  "Education",
  "Real Estate",
  "Consulting",
  "Hospitality",
  "Public Sector",
  "Other",
]

// Company size options from schema enum
const companySizeOptions = [
  { value: "STARTUP", label: "Startup (1-10 employees)" },
  { value: "SMALL", label: "Small (11-50 employees)" },
  { value: "MEDIUM", label: "Medium (51-200 employees)" },
  { value: "LARGE", label: "Large (201-1000 employees)" },
  { value: "ENTERPRISE", label: "Enterprise (1000+ employees)" },
]

// Company status options from schema enum
const statusOptions = [
  { value: "ACTIVE", label: "Active" },
  { value: "PAUSED", label: "Paused" },
  { value: "NON_ACTIVE", label: "Non Active" },
]

export default function Step1Company({ formData, updateForm, nextStep }: Step1Props) {
  const [errors, setErrors] = React.useState<any>({})

  const validate = () => {
    const newErrors: any = {}

    if (!formData.companyName) newErrors.companyName = "Company name is required."
    if (!formData.sector) newErrors.sector = "Sector is required."
    if (!formData.description) newErrors.description = "Description is required."
    if (!formData.website) {
      newErrors.website = "Website is required."
    } else if (!/^https?:\/\//.test(formData.website)) {
      newErrors.website = "Please enter a valid URL (must start with http:// or https://)."
    }

    // Validate sales person fields
    if (!formData.salesPerson?.firstName)
      newErrors.salesPersonFirstName = "Sales person first name is required."

    if (!formData.salesPerson?.lastName)
      newErrors.salesPersonLastName = "Sales person last name is required."

    if (!formData.salesPerson?.email) {
      newErrors.salesPersonEmail = "Sales person email is required."
    } else if (!/\S+@\S+\.\S+/.test(formData.salesPerson.email)) {
      newErrors.salesPersonEmail = "Please enter a valid email address."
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
        <CardTitle>Step 1: Company Onboarding</CardTitle>
        <CardDescription>Please fill in the details for the company you are onboarding.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="mb-4 text-lg font-medium">Company Details</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="companyName">
                Company Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) => updateForm({ companyName: e.target.value })}
                className={cn(errors.companyName && "border-red-500")}
              />
              {errors.companyName && <p className="text-sm text-red-500">{errors.companyName}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="sector">
                Sector <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.sector} onValueChange={(value) => updateForm({ sector: value })}>
                <SelectTrigger id="sector" className={cn(errors.sector && "border-red-500")}> 
                  <SelectValue placeholder="Select a sector" />
                </SelectTrigger>
                <SelectContent>
                  {companySectors.map((sector) => (
                    <SelectItem key={sector} value={sector}>
                      {sector}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.sector && <p className="text-sm text-red-500">{errors.sector}</p>}
            </div>
            
            <div className="col-span-1 space-y-2 md:col-span-2">
              <Label htmlFor="description">
                Description <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => updateForm({ description: e.target.value })}
                className={cn(errors.description && "border-red-500")}
                placeholder="Brief description of the company and its business..."
              />
              {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="website">
                Website <span className="text-red-500">*</span>
              </Label>
              <Input
                id="website"
                type="url"
                value={formData.website}
                onChange={(e) => updateForm({ website: e.target.value })}
                className={cn(errors.website && "border-red-500")}
                placeholder="https://example.com"
              />
              {errors.website && <p className="text-sm text-red-500">{errors.website}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="companySize">
                Company Size <span className="text-red-500">*</span>
              </Label>
              <Select 
                value={formData.companySize} 
                onValueChange={(value: "STARTUP" | "SMALL" | "MEDIUM" | "LARGE" | "ENTERPRISE") => 
                  updateForm({ companySize: value })
                }
              >
                <SelectTrigger id="companySize">
                  <SelectValue placeholder="Select company size" />
                </SelectTrigger>
                <SelectContent>
                  {companySizeOptions.map((size) => (
                    <SelectItem key={size.value} value={size.value}>
                      {size.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="status">Company Status</Label>
              <Select 
                value={formData.status} 
                onValueChange={(value: "ACTIVE" | "PAUSED" | "NON_ACTIVE") => 
                  updateForm({ status: value })
                }
              >
                <SelectTrigger id="status">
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
        </div>
        
        <Separator />
        
        <div>
          <h3 className="mb-4 text-lg font-medium">Sales Person</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>First Name <span className="text-red-500">*</span></Label>
              <Input
                value={formData.salesPerson?.firstName || ""}
                onChange={(e) =>
                  updateForm({
                    salesPerson: {
                      ...formData.salesPerson,
                      firstName: e.target.value,
                    },
                  })
                }
                className={cn(errors.salesPersonFirstName && "border-red-500")}
              />
              {errors.salesPersonFirstName && (
                <p className="text-sm text-red-500">{errors.salesPersonFirstName}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label>Last Name <span className="text-red-500">*</span></Label>
              <Input
                value={formData.salesPerson?.lastName || ""}
                onChange={(e) =>
                  updateForm({
                    salesPerson: {
                      ...formData.salesPerson,
                      lastName: e.target.value,
                    },
                  })
                }
                className={cn(errors.salesPersonLastName && "border-red-500")}
              />
              {errors.salesPersonLastName && (
                <p className="text-sm text-red-500">{errors.salesPersonLastName}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label>Email <span className="text-red-500">*</span></Label>
              <Input
                type="email"
                value={formData.salesPerson?.email || ""}
                onChange={(e) =>
                  updateForm({
                    salesPerson: {
                      ...formData.salesPerson,
                      email: e.target.value,
                    },
                  })
                }
                className={cn(errors.salesPersonEmail && "border-red-500")}
                placeholder="sales@example.com"
              />
              {errors.salesPersonEmail && (
                <p className="text-sm text-red-500">{errors.salesPersonEmail}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input
                value={formData.salesPerson?.phoneNumber || ""}
                onChange={(e) =>
                  updateForm({
                    salesPerson: {
                      ...formData.salesPerson,
                      phoneNumber: e.target.value,
                    },
                  })
                }
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="justify-end">
        <Button onClick={handleNext}>Next Step</Button>
      </CardFooter>
    </Card>
  )
}