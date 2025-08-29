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
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { PromptWithRelations } from "@/hooks/use-prompts"

interface EditPromptDialogProps {
  prompt: PromptWithRelations
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onSave: (prompt: PromptWithRelations) => void
}

export function EditPromptDialog({ prompt, isOpen, onOpenChange, onSave }: EditPromptDialogProps) {
  const [editedPrompt, setEditedPrompt] = React.useState<PromptWithRelations>(prompt)
  const [isSaving, setIsSaving] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  React.useEffect(() => {
    setEditedPrompt(prompt)
    setErrors({}) // Clear errors when prompt changes
  }, [prompt])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!editedPrompt.name.trim()) {
      newErrors.name = "Prompt name is required"
    } else if (editedPrompt.name.trim().length < 3) {
      newErrors.name = "Prompt name must be at least 3 characters"
    } else if (editedPrompt.name.trim().length > 100) {
      newErrors.name = "Prompt name must be less than 100 characters"
    }

    if (!editedPrompt.content.trim()) {
      newErrors.content = "Prompt content is required"
    } else if (editedPrompt.content.trim().length < 10) {
      newErrors.content = "Prompt content must be at least 10 characters"
    } else if (editedPrompt.content.trim().length > 5000) {
      newErrors.content = "Prompt content must be less than 5000 characters"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setIsSaving(true)
    try {
      await onSave({
        ...editedPrompt,
        name: editedPrompt.name.trim(),
        content: editedPrompt.content.trim()
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setEditedPrompt(prompt) // Reset to original values
    setErrors({}) // Clear errors
    onOpenChange(false)
  }

  const handleInputChange = (field: keyof PromptWithRelations, value: string) => {
    setEditedPrompt(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }))
    }
  }

  const handleStatusChange = (status: 'active' | 'inactive' | 'paused') => {
    setEditedPrompt(prev => ({ ...prev, status }))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600'
      case 'paused': return 'text-yellow-600'
      case 'inactive': return 'text-gray-600'
      default: return 'text-gray-600'
    }
  }

  const getStatusBadgeVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'active': return 'default'
      case 'paused': return 'outline'
      case 'inactive': return 'secondary'
      default: return 'secondary'
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[625px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Prompt</DialogTitle>
          <DialogDescription>
            Make changes to your prompt here. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-3   py-4">
          {/* Prompt Name */}
          <div className="grid grid-cols-4 justify-start items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name <span className="text-destructive">*</span>
            </Label>
            <div className="col-span-3 space-y-1">
              <Input
                id="name"
                value={editedPrompt.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className={errors.name ? "border-destructive" : ""}
                placeholder="Enter prompt name"
                maxLength={100}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
              <p className="text-xs text-muted-foreground">
                {editedPrompt.name.length}/100 characters
              </p>
            </div>
          </div>

          {/* Company Name (Read-only) */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Company</Label>
            <div className="col-span-3">
              <Badge variant="secondary">{editedPrompt.company.name}</Badge>
            </div>
          </div>

          {/* Project (Read-only if exists) */}
          {editedPrompt.project && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Project</Label>
              <div className="col-span-3">
                <Badge variant="outline">{editedPrompt.project.name}</Badge>
              </div>
            </div>
          )}

          {/* Status */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="status" className="text-right">
              Status
            </Label>
            <div className="col-span-3 space-y-2">
              <Select value={editedPrompt.status} onValueChange={handleStatusChange}>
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
              <Badge variant={getStatusBadgeVariant(editedPrompt.status)} className={getStatusColor(editedPrompt.status)}>
                {editedPrompt.status.charAt(0).toUpperCase() + editedPrompt.status.slice(1)}
              </Badge>
            </div>
          </div>

          {/* Content */}
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="content" className="pt-2 text-right">
              Content <span className="text-destructive">*</span>
            </Label>
            <div className="col-span-3 space-y-1">
              <Textarea
                id="content"
                value={editedPrompt.content}
                onChange={(e) => handleInputChange("content", e.target.value)}
                className={`min-h-[200px] ${errors.content ? "border-destructive" : ""}`}
                placeholder="Enter the prompt content here."
                maxLength={5000}
              />
              {errors.content && (
                <p className="text-sm text-destructive">{errors.content}</p>
              )}
              <p className="text-xs text-muted-foreground">
                {editedPrompt.content.length}/5000 characters
              </p>
            </div>
          </div>

          {/* Metadata */}
          <div className="grid grid-cols-4 items-start gap-4 pt-4 border-t">
            <Label className="text-right text-sm text-muted-foreground">
              Metadata
            </Label>
            <div className="col-span-3 space-y-2 text-sm text-muted-foreground">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-medium">Created:</span>
                  <div>{new Date(editedPrompt.createdAt).toLocaleDateString()}</div>
                  <div className="text-xs">
                    {new Date(editedPrompt.createdAt).toLocaleTimeString()}
                  </div>
                </div>
                <div>
                  <span className="font-medium">Last updated:</span>
                  <div>{new Date(editedPrompt.updatedAt).toLocaleDateString()}</div>
                  <div className="text-xs">
                    {new Date(editedPrompt.updatedAt).toLocaleTimeString()}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <span className="font-medium">Created by:</span>
                  <div>{editedPrompt.createdBy.name || editedPrompt.createdBy.email}</div>
                </div>
                <div>
                  <span className="font-medium">Last updated by:</span>
                  <div>{editedPrompt.lastUpdatedBy.name || editedPrompt.lastUpdatedBy.email}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}