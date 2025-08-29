"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useCompanyApi, type Company } from "@/hooks/use-company-api"
import Step1Details from "./create-stream/step-1-details"
import Step2Notifications from "./create-stream/step-2-notifications"

interface CreateStreamDialogProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  organisation: Company
}

export type NewStreamData = {
  projectId: string
  name: string
  description?: string
  managerId: string
  startDate: string
  endDate: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  emailFrequency: 'DAILY' | 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS'
  emailStartDate?: string
  emailEndDate?: string
}

const initialStreamData: NewStreamData = {
  projectId: "",
  name: "",
  description: "",
  managerId: "",
  startDate: new Date().toISOString(),
  endDate: new Date(new Date().setMonth(new Date().getMonth() + 3)).toISOString(),
  status: "ACTIVE",
  emailFrequency: 'WEEKLY',
  emailStartDate: new Date().toISOString(),
  emailEndDate: new Date(new Date().setMonth(new Date().getMonth() + 3)).toISOString(),
}

export function CreateStreamDialog({ isOpen, onOpenChange, organisation }: CreateStreamDialogProps) {
  const { useCreateStream } = useCompanyApi(organisation.slug)
  const createStreamMutation = useCreateStream()
  
  const [currentStep, setCurrentStep] = React.useState(1)
  const [streamData, setStreamData] = React.useState<NewStreamData>(initialStreamData)

  const resetState = () => {
    setCurrentStep(1)
    setStreamData(initialStreamData)
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      resetState()
    }
    onOpenChange(open)
  }

  const nextStep = () => setCurrentStep((prev) => prev + 1)
  const prevStep = () => setCurrentStep((prev) => prev - 1)

  const handleCreateStream = async () => {
    try {
      await createStreamMutation.mutateAsync(streamData)
      handleOpenChange(false)
    } catch (error) {
      console.error('Error creating stream:', error)
      // Error is handled by the mutation hook with toast notifications
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Stream</DialogTitle>
        </DialogHeader>
        
        {currentStep === 1 && (
          <Step1Details
            streamData={streamData}
            setStreamData={setStreamData}
            organisation={organisation}
            nextStep={nextStep}
            onCancel={() => handleOpenChange(false)}
          />
        )}
        
        {currentStep === 2 && (
          <Step2Notifications
            streamData={streamData}
            setStreamData={setStreamData}
            prevStep={prevStep}
            onCreate={handleCreateStream}
            isLoading={createStreamMutation.isPending}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}