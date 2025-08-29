"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface CreatePromptDialogProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onCreate: (prompt: {
    name: string
    content: string
    status: 'active' | 'inactive' | 'paused'
    projectId?: string
  }) => void
}

const initialState = {
  name: "",
  content: "",
  status: "active" as const,
  projectId: undefined as string | undefined,
}

export function CreatePromptDialog({ isOpen, onOpenChange, onCreate }: CreatePromptDialogProps) {
  const [newPrompt, setNewPrompt] = React.useState(initialState)
  const [isCreating, setIsCreating] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!newPrompt.name.trim()) {
      newErrors.name = "Prompt name is required"
    } else if (newPrompt.name.trim().length < 3) {
      newErrors.name = "Prompt name must be at least 3 characters"
    } else if (newPrompt.name.trim().length > 100) {
      newErrors.name = "Prompt name must be less than 100 characters"
    }

    if (!newPrompt.content.trim()) {
      newErrors.content = "Prompt content is required"
    } else if (newPrompt.content.trim().length < 10) {
      newErrors.content = "Prompt content must be at least 10 characters"
    } else if (newPrompt.content.trim().length > 5000) {
      newErrors.content = "Prompt content must be less than 5000 characters"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleCreate = async () => {
    if (!validateForm()) return

    setIsCreating(true)
    try {
      await onCreate({
        name: newPrompt.name.trim(),
        content: newPrompt.content.trim(),
        status: newPrompt.status,
        projectId: newPrompt.projectId
      })
      // Reset form on successful creation
      setNewPrompt(initialState)
      setErrors({})
    } finally {
      setIsCreating(false)
    }
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setNewPrompt(initialState)
      setErrors({})
    }
    onOpenChange(open)
  }

  const handleInputChange = (field: keyof typeof newPrompt, value: string) => {
    setNewPrompt(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }))
    }
  }

  const handleStatusChange = (status: 'active' | 'inactive' | 'paused') => {
    setNewPrompt((prev:any) => ({ ...prev, status }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[625px]  max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Prompt</DialogTitle>
          <DialogDescription>
            Add a new prompt to the system. Click create when you're done.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-6 py-4">
          {/* Prompt Name */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="new-name" className="text-right">
              Name <span className="text-destructive">*</span>
            </Label>
            <div className="col-span-3 space-y-1">
              <Input
                id="new-name"
                value={newPrompt.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className={errors.name ? "border-destructive" : ""}
                placeholder="e.g., Customer Support Prompt"
                maxLength={100}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
              <p className="text-xs text-muted-foreground">
                {newPrompt.name.length}/100 characters
              </p>
            </div>
          </div>

          {/* Status */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="new-status" className="text-right">
              Status
            </Label>
            <div className="col-span-3">
              <Select value={newPrompt.status} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span>Active</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="paused">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span>Paused</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="inactive">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                      <span>Inactive</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Content */}
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="new-content" className="pt-2 text-right">
              Content <span className="text-destructive">*</span>
            </Label>
            <div className="col-span-3 space-y-1">
              <Textarea
                id="new-content"
                value={newPrompt.content}
                onChange={(e) => handleInputChange("content", e.target.value)}
                className={`min-h-[200px] ${errors.content ? "border-destructive" : ""}`}
                placeholder="Enter the prompt content here. Be specific about the AI's role and behavior."
                maxLength={5000}
              />
              {errors.content && (
                <p className="text-sm text-destructive">{errors.content}</p>
              )}
              <p className="text-xs text-muted-foreground">
                {newPrompt.content.length}/5000 characters
              </p>
            </div>
          </div>

          {/* Help Text */}
          <div className="grid grid-cols-4 items-start gap-4">
            <div className="col-start-2 col-span-3">
              <div className="rounded-lg bg-muted p-4 text-sm">
                <h4 className="font-medium mb-2">Tips for writing effective prompts:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Be clear and specific about the AI's role</li>
                  <li>• Include context and background information</li>
                  <li>• Specify the desired output format</li>
                  <li>• Add examples if helpful</li>
                  <li>• Consider edge cases and limitations</li>
                </ul>
                <div className="mt-3 pt-3 border-t">
                  <h4 className="font-medium mb-2">Status definitions:</h4>
                  <ul className="space-y-1 text-muted-foreground">
                    <li>• <span className="font-medium text-green-600">Active:</span> Prompt is ready to use</li>
                    <li>• <span className="font-medium text-yellow-600">Paused:</span> Temporarily disabled but can be resumed</li>
                    <li>• <span className="font-medium text-gray-600">Inactive:</span> Not in use, archived</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isCreating}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={isCreating}>
            {isCreating ? "Creating..." : "Create Prompt"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}