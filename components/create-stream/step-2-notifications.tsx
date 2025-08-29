"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Loader2 } from "lucide-react"
import type { NewStreamData } from "../create-stream-dialog"

interface Step2Props {
  streamData: NewStreamData
  setStreamData: React.Dispatch<React.SetStateAction<NewStreamData>>
  prevStep: () => void
  onCreate: () => void
  isLoading: boolean
}

export default function Step2Notifications({ 
  streamData, 
  setStreamData, 
  prevStep, 
  onCreate, 
  isLoading 
}: Step2Props) {
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const handleEmailFrequencyChange = (value: string) => {
    setStreamData(prev => ({
      ...prev,
      emailFrequency: value as NewStreamData['emailFrequency']
    }))
    setErrors(prev => ({ ...prev, emailFrequency: '' }))
  }

  const handleEmailStartDateChange = (date: Date | undefined) => {
    if (date) {
      setStreamData(prev => ({
        ...prev,
        emailStartDate: date.toISOString()
      }))
      setErrors(prev => ({ ...prev, emailStartDate: '' }))
    }
  }

  const handleEmailEndDateChange = (date: Date | undefined) => {
    if (date) {
      setStreamData(prev => ({
        ...prev,
        emailEndDate: date.toISOString()
      }))
      setErrors(prev => ({ ...prev, emailEndDate: '' }))
    }
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}
    
    if (!streamData.emailFrequency) {
      newErrors.emailFrequency = "Email frequency is required."
    }
    
    if (!streamData.emailStartDate) {
      newErrors.emailStartDate = "Email start date is required."
    }
    
    if (!streamData.emailEndDate) {
      newErrors.emailEndDate = "Email end date is required."
    }
    
    // Validate that email end date is after email start date
    if (streamData.emailStartDate && streamData.emailEndDate) {
      const startDate = new Date(streamData.emailStartDate)
      const endDate = new Date(streamData.emailEndDate)
      
      if (endDate <= startDate) {
        newErrors.emailEndDate = "Email end date must be after email start date."
      }
    }
    
    // Validate that email dates are within stream dates
    if (streamData.emailStartDate && streamData.startDate) {
      const emailStart = new Date(streamData.emailStartDate)
      const streamStart = new Date(streamData.startDate)
      
      if (emailStart < streamStart) {
        newErrors.emailStartDate = "Email start date cannot be before stream start date."
      }
    }
    
    if (streamData.emailEndDate && streamData.endDate) {
      const emailEnd = new Date(streamData.emailEndDate)
      const streamEnd = new Date(streamData.endDate)
      
      if (emailEnd > streamEnd) {
        newErrors.emailEndDate = "Email end date cannot be after stream end date."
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

  // Calculate estimated email count
  const getEstimatedEmailCount = () => {
    if (!streamData.emailStartDate || !streamData.emailEndDate || !streamData.emailFrequency) {
      return 0
    }
    
    const startDate = new Date(streamData.emailStartDate)
    const endDate = new Date(streamData.emailEndDate)
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    switch (streamData.emailFrequency) {
      case 'DAILY':
        return Math.ceil(diffDays)
      case 'WEEKLY':
        return Math.ceil(diffDays / 7)
      case 'BI_WEEKLY':
        return Math.ceil(diffDays / 14)
      case 'MONTHLY':
        return Math.ceil(diffDays / 30)
      case 'EVERY_2_MONTHS':
        return Math.ceil(diffDays / 60)
      case 'EVERY_3_MONTHS':
        return Math.ceil(diffDays / 90)
      default:
        return 0
    }
  }

  const formatFrequencyDisplay = (frequency: string) => {
    return frequency.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())
  }

  return (
    <>
      <DialogDescription>
        Step 2 of 2: Configure email notification settings for the stream.
      </DialogDescription>
      
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label>Email Trigger Frequency</Label>
          <Select
            value={streamData.emailFrequency || ''}
            onValueChange={handleEmailFrequencyChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select frequency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DAILY">Daily</SelectItem>
              <SelectItem value="WEEKLY">Weekly</SelectItem>
              <SelectItem value="BI_WEEKLY">Bi-weekly</SelectItem>
              <SelectItem value="MONTHLY">Monthly</SelectItem>
              <SelectItem value="EVERY_2_MONTHS">Every 2 Months</SelectItem>
              <SelectItem value="EVERY_3_MONTHS">Every 3 Months</SelectItem>
            </SelectContent>
          </Select>
          {errors.emailFrequency && (
            <p className="text-sm text-red-500">{errors.emailFrequency}</p>
          )}
        </div>
        
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Start Date of Sending Emails</Label>
            <DatePicker
              date={streamData.emailStartDate ? new Date(streamData.emailStartDate) : undefined}
              setDate={handleEmailStartDateChange}
            />
            {errors.emailStartDate && (
              <p className="text-sm text-red-500">{errors.emailStartDate}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label>End Date of Sending Emails</Label>
            <DatePicker
              date={streamData.emailEndDate ? new Date(streamData.emailEndDate) : undefined}
              setDate={handleEmailEndDateChange}
            />
            {errors.emailEndDate && (
              <p className="text-sm text-red-500">{errors.emailEndDate}</p>
            )}
          </div>
        </div>

        {/* Email Schedule Summary */}
        {streamData.emailFrequency && streamData.emailStartDate && streamData.emailEndDate && (
          <div className="p-3 bg-muted/50 rounded-md">
            <h4 className="text-sm font-medium mb-1">Email Schedule Summary</h4>
            <div className="text-xs text-muted-foreground space-y-1">
              <div>
                <strong>Frequency:</strong> {formatFrequencyDisplay(streamData.emailFrequency)}
              </div>
              <div>
                <strong>Duration:</strong> {new Date(streamData.emailStartDate).toLocaleDateString()} - {new Date(streamData.emailEndDate).toLocaleDateString()}
              </div>
              <div>
                <strong>Estimated Emails:</strong> ~{getEstimatedEmailCount()} emails will be sent
              </div>
            </div>
          </div>
        )}

        {/* Stream Information */}
        <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
          <h4 className="text-sm font-medium mb-1 text-blue-900">Stream Information</h4>
          <div className="text-xs text-blue-700 space-y-1">
            <div><strong>Stream:</strong> {streamData.name}</div>
            <div><strong>Duration:</strong> {new Date(streamData.startDate).toLocaleDateString()} - {new Date(streamData.endDate).toLocaleDateString()}</div>
            <div><strong>Status:</strong> {streamData.status.toLowerCase()}</div>
          </div>
        </div>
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
          disabled={isLoading}
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isLoading ? 'Creating...' : 'Create Stream'}
        </Button>
      </DialogFooter>
    </>
  )
}