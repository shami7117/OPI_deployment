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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Loader2, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Company, useCompanyApi } from "@/hooks/use-company-api"
import { toast } from "sonner"

interface EditOrganisationDialogProps {
  organisation: Company
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  companySlug: string
}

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

interface FormData {
  name: string
  sector: string
  description: string
  website: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  salesPerson: {
    firstName: string
    lastName: string
    email: string
  }
}

interface FormErrors {
  name?: string
  sector?: string
  website?: string
  salesPerson?: {
    firstName?: string
    lastName?: string
    email?: string
  }
}

export function EditOrganisationDialog({ 
  organisation, 
  isOpen, 
  onOpenChange, 
  companySlug 
}: EditOrganisationDialogProps) {
  const { useUpdateCompany } = useCompanyApi(companySlug)
  const updateCompanyMutation = useUpdateCompany()

  const [formData, setFormData] = React.useState<FormData>({
    name: '',
    sector: '',
    description: '',
    website: '',
    status: 'ACTIVE',
    salesPerson: {
      firstName: '',
      lastName: '',
      email: ''
    }
  })

  const [errors, setErrors] = React.useState<FormErrors>({})
  const [hasChanges, setHasChanges] = React.useState(false)

  // Initialize form data when dialog opens or organisation changes
  React.useEffect(() => {
    if (isOpen && organisation) {
      const initialData: FormData = {
        name: organisation.name || '',
        sector: organisation.sector || '',
        description: organisation.description || '',
        website: organisation.website || '',
        status: organisation.status || 'ACTIVE',
        salesPerson: {
          firstName: organisation.salesPerson?.firstName || '',
          lastName: organisation.salesPerson?.lastName || '',
          email: organisation.salesPerson?.email || ''
        }
      }
      setFormData(initialData)
      setErrors({})
      setHasChanges(false)
    }
  }, [organisation, isOpen])

  // Track form changes
  React.useEffect(() => {
    if (organisation) {
      const hasChanged = 
        formData.name !== (organisation.name || '') ||
        formData.sector !== (organisation.sector || '') ||
        formData.description !== (organisation.description || '') ||
        formData.website !== (organisation.website || '') ||
        formData.status !== organisation.status ||
        formData.salesPerson.firstName !== (organisation.salesPerson?.firstName || '') ||
        formData.salesPerson.lastName !== (organisation.salesPerson?.lastName || '') ||
        formData.salesPerson.email !== (organisation.salesPerson?.email || '')
      
      setHasChanges(hasChanged)
    }
  }, [formData, organisation])

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    // Validate company name
    if (!formData.name.trim()) {
      newErrors.name = 'Company name is required'
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Company name must be at least 2 characters'
    }

    // Validate sector
    if (!formData.sector) {
      newErrors.sector = 'Please select a sector'
    }

    // Validate website URL if provided
    if (formData.website && formData.website.trim()) {
      try {
        new URL(formData.website)
      } catch {
        newErrors.website = 'Please enter a valid URL (e.g., https://example.com)'
      }
    }

    // Validate sales person
    const salesPersonErrors: FormErrors['salesPerson'] = {}
    
    if (!formData.salesPerson.firstName.trim()) {
      salesPersonErrors.firstName = 'First name is required'
    }
    
    if (!formData.salesPerson.lastName.trim()) {
      salesPersonErrors.lastName = 'Last name is required'
    }
    
    if (!formData.salesPerson.email.trim()) {
      salesPersonErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.salesPerson.email)) {
      salesPersonErrors.email = 'Please enter a valid email address'
    }

    if (Object.keys(salesPersonErrors).length > 0) {
      newErrors.salesPerson = salesPersonErrors
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) {
      toast.error('Please fix the errors before saving')
      return
    }

    if (!hasChanges) {
      toast.info('No changes to save')
      return
    }

    try {
      const updateData: Partial<Company> = {
        name: formData.name.trim(),
        sector: formData.sector,
        description: formData.description.trim() || undefined,
        website: formData.website.trim() || undefined,
        status: formData.status,
        salesPerson: {
          ...organisation.salesPerson,
          firstName: formData.salesPerson.firstName.trim(),
          lastName: formData.salesPerson.lastName.trim(),
          email: formData.salesPerson.email.trim()
        }
      }

      await updateCompanyMutation.mutateAsync(updateData)
      onOpenChange(false)
    } catch (error) {
      // Error is handled by the mutation's onError callback
      console.error('Failed to update company:', error)
    }
  }

  const handleCancel = () => {
    if (hasChanges) {
      const confirmDiscard = window.confirm(
        'You have unsaved changes. Are you sure you want to discard them?'
      )
      if (!confirmDiscard) return
    }
    onOpenChange(false)
  }

  const updateFormData = (updates: Partial<FormData>) => {
    setFormData(prev => ({ ...prev, ...updates }))
  }

  const updateSalesPerson = (updates: Partial<FormData['salesPerson']>) => {
    setFormData(prev => ({
      ...prev,
      salesPerson: { ...prev.salesPerson, ...updates }
    }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Organisation: {organisation.name}</DialogTitle>
          <DialogDescription>
            Make changes to the company details here. Click save when you're done.
          </DialogDescription>
        </DialogHeader>

        {updateCompanyMutation.error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {updateCompanyMutation.error.message || 'Failed to update company'}
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6 py-4">
          <div>
            <h3 className="mb-4 text-lg font-medium">Company Details</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="companyName">
                  Company Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="companyName"
                  value={formData.name}
                  onChange={(e) => updateFormData({ name: e.target.value })}
                  className={errors.name ? "border-red-500" : ""}
                  placeholder="Enter company name"
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="sector">
                  Sector <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.sector}
                  onValueChange={(value) => updateFormData({ sector: value })}
                >
                  <SelectTrigger 
                    id="sector"
                    className={errors.sector ? "border-red-500" : ""}
                  >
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
                {errors.sector && (
                  <p className="text-sm text-red-500">{errors.sector}</p>
                )}
              </div>

              <div className="col-span-1 space-y-2 md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => updateFormData({ description: e.target.value })}
                  placeholder="Enter company description"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  type="url"
                  value={formData.website}
                  onChange={(e) => updateFormData({ website: e.target.value })}
                  className={errors.website ? "border-red-500" : ""}
                  placeholder="https://example.com"
                />
                {errors.website && (
                  <p className="text-sm text-red-500">{errors.website}</p>
                )}
              </div>

              <div className="flex items-center space-x-2 pt-5">
                <Switch
                  id="companyStatus"
                  checked={formData.status === "ACTIVE"}
                  onCheckedChange={(checked) => 
                    updateFormData({ status: checked ? "ACTIVE" : "NON_ACTIVE" })
                  }
                />
                <Label htmlFor="companyStatus">Status (Active)</Label>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="mb-4 text-lg font-medium">Sales Person Details</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="salesFirstName">
                  First Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="salesFirstName"
                  value={formData.salesPerson.firstName}
                  onChange={(e) => updateSalesPerson({ firstName: e.target.value })}
                  className={errors.salesPerson?.firstName ? "border-red-500" : ""}
                  placeholder="Enter first name"
                />
                {errors.salesPerson?.firstName && (
                  <p className="text-sm text-red-500">{errors.salesPerson.firstName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="salesLastName">
                  Last Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="salesLastName"
                  value={formData.salesPerson.lastName}
                  onChange={(e) => updateSalesPerson({ lastName: e.target.value })}
                  className={errors.salesPerson?.lastName ? "border-red-500" : ""}
                  placeholder="Enter last name"
                />
                {errors.salesPerson?.lastName && (
                  <p className="text-sm text-red-500">{errors.salesPerson.lastName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="salesEmail">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="salesEmail"
                  type="email"
                  value={formData.salesPerson.email}
                  onChange={(e) => updateSalesPerson({ email: e.target.value })}
                  className={errors.salesPerson?.email ? "border-red-500" : ""}
                  placeholder="Enter email address"
                />
                {errors.salesPerson?.email && (
                  <p className="text-sm text-red-500">{errors.salesPerson.email}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={handleCancel}
            disabled={updateCompanyMutation.isPending}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={updateCompanyMutation.isPending || !hasChanges}
          >
            {updateCompanyMutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {updateCompanyMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}