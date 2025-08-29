import React from "react"
import { cn } from "@/lib/utils"

interface StepIndicatorProps {
  steps: string[]
  currentStep: number
}

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-between">
      {steps.map((step, index) => {
        const stepNumber = index + 1
        const isCompleted = currentStep > stepNumber
        const isActive = currentStep === stepNumber

        return (
          <React.Fragment key={step}>
            <div className="flex flex-col items-center text-center">
              <div
                className={cn(
                  "flex size-8 items-center justify-center rounded-full border-2 font-semibold",
                  isActive ? "border-primary text-primary" : "border-muted-foreground text-muted-foreground",
                  isCompleted && "border-primary bg-primary text-primary-foreground",
                )}
              >
                {isCompleted ? "✓" : stepNumber}
              </div>
              <p
                className={cn(
                  "mt-2 text-sm font-medium",
                  isActive ? "text-primary" : "text-muted-foreground",
                  isCompleted && "text-primary",
                )}
              >
                {step}
              </p>
            </div>
            {stepNumber < steps.length && <div className="h-0.5 flex-1 bg-border" />}
          </React.Fragment>
        )
      })}
    </div>
  )
}
