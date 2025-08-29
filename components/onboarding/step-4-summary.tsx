"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Loader2 } from "lucide-react"
import type { OnboardingFormData } from "../onboarding-form"

interface Step4Props {
  formData: OnboardingFormData
  prevStep: () => void
  handleSubmit: () => void
  isSubmitting?: boolean
}

const DetailItem = ({ label, value }: { label: string; value?: string | null }) => (
  <div>
    <p className="text-sm font-medium text-muted-foreground">{label}</p>
    <p className="text-base font-semibold">{value || "N/A"}</p>
  </div>
)

export default function Step4Summary({ formData, prevStep, handleSubmit, isSubmitting = false }: Step4Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Step 4: Summary</CardTitle>
        <CardDescription>Please review all the information before submitting.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="mb-4 text-lg font-medium">Company Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <DetailItem label="Company Name" value={formData.companyName} />
            {/* <DetailItem label="Industry" value={formData.industry} /> */}
            <DetailItem label="Website" value={formData.website} />
            <DetailItem label="Company Size" value={formData.companySize} />
            {/* <DetailItem label="Status" value={formData.companyStatus ? "Active" : "Not Active"} /> */}
            <div className="col-span-2">
              <DetailItem label="Description" value={formData.description} />
            </div>
          </div>
        </div>
        <Separator />
        <div>
          <h3 className="mb-4 text-lg font-medium">Sales Person</h3>
<div className="grid grid-cols-2 gap-4">
  <DetailItem label="First Name" value={formData.salesPerson.firstName} />
  <DetailItem label="Last Name" value={formData.salesPerson.lastName} />
  <DetailItem label="Email" value={formData.salesPerson.email} />
  <DetailItem label="Phone Number" value={formData.salesPerson.phoneNumber} />
</div>

        </div>
        <Separator />
        <div>
          <h3 className="mb-4 text-lg font-medium">Project Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <DetailItem label="Project Name" value={formData.project.name} />
            <DetailItem label="Status" value={formData.project.status} />
            <DetailItem label="Start Date" value={formData.project.startDate ? new Date(formData.project.startDate).toLocaleDateString() : undefined} />
            <DetailItem label="End Date" value={formData.project.endDate ? new Date(formData.project.endDate).toLocaleDateString() : undefined} />
            <DetailItem label="Priority" value={formData.project.priority} />
            <div className="col-span-2">
              <DetailItem label="Project Description" value={formData.project.description} />
            </div>
          </div>
        </div>
        <Separator />
        <div>
          <h3 className="mb-4 text-lg font-medium">Change Manager</h3>
          <div className="grid grid-cols-2 gap-4">
            <DetailItem label="First Name" value={formData.changeManager.firstName} />
            <DetailItem label="Last Name" value={formData.changeManager.lastName} />
            <DetailItem label="Email" value={formData.changeManager.email} />
      
            <DetailItem label="Job Title" value={formData.changeManager.jobTitle} />
            <DetailItem label="Department" value={formData.changeManager.department} />
            <DetailItem label="Phone Number" value={formData.changeManager.phoneNumber} />
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-between">
        <Button variant="outline" onClick={prevStep} disabled={isSubmitting}>
          Previous Step
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Onboarding"
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}