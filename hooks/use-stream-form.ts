// hooks/use-stream-form.ts
import { useState, useEffect, useCallback, useMemo } from 'react'
import { Stream, UpdateStreamPayload } from './use-streams'

export interface StreamFormState {
  id?: string
  name: string
  description: string
  startDate: string
  endDate: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  managerId: string
  emailFrequency: 'DAILY' | 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS'
  emailStartDate: string
  emailEndDate: string
  projectId: string
}

const createInitialState = (): StreamFormState => ({
  name: '',
  description: '',
  startDate: '',
  endDate: '',
  status: 'ACTIVE',
  managerId: '',
  emailFrequency: 'WEEKLY',
  emailStartDate: '',
  emailEndDate: '',
  projectId: '',
})

export function useStreamForm(stream: Stream | undefined) {
  const [formState, setFormState] = useState<StreamFormState>(createInitialState())
  const [originalState, setOriginalState] = useState<StreamFormState>(createInitialState())

  // Initialize form with stream data
  useEffect(() => {
    if (stream) {
      const newState: StreamFormState = {
        id: stream.id,
        name: stream.name || '',
        description: stream.description || '',
        startDate: stream.startDate || '',
        endDate: stream.endDate || '',
        status: stream.status,
        managerId: stream.managerId || '',
        emailFrequency: stream.emailFrequency,
        emailStartDate: stream.emailStartDate || '',
        emailEndDate: stream.emailEndDate || '',
        projectId: stream.projectId || '',
      }
      setFormState(newState)
      setOriginalState(newState)
    } else {
      const initialState = createInitialState()
      setFormState(initialState)
      setOriginalState(initialState)
    }
  }, [stream])

  const updateField = useCallback(<K extends keyof StreamFormState>(
    field: K, 
    value: StreamFormState[K]
  ) => {
    setFormState(prev => ({ ...prev, [field]: value }))
  }, [])

  const updateMultipleFields = useCallback((updates: Partial<StreamFormState>) => {
    setFormState(prev => ({ ...prev, ...updates }))
  }, [])

  const resetForm = useCallback(() => {
    setFormState(originalState)
  }, [originalState])

  const clearForm = useCallback(() => {
    const initialState = createInitialState()
    setFormState(initialState)
    setOriginalState(initialState)
  }, [])

  // Check if form has unsaved changes
  const hasChanges = useMemo(() => {
    if (!stream) return false
    
    return Object.keys(formState).some(key => {
      const field = key as keyof StreamFormState
      return formState[field] !== originalState[field]
    })
  }, [formState, originalState, stream])

  // Get form data for API submission
  const getFormPayload = useCallback((): UpdateStreamPayload => {
    const payload: UpdateStreamPayload = {}
    
    if (formState.name !== originalState.name) payload.name = formState.name
    if (formState.description !== originalState.description) payload.description = formState.description
    if (formState.startDate !== originalState.startDate) payload.startDate = formState.startDate || undefined
    if (formState.endDate !== originalState.endDate) payload.endDate = formState.endDate || undefined
    if (formState.status !== originalState.status) payload.status = formState.status
    if (formState.managerId !== originalState.managerId) payload.managerId = formState.managerId
    if (formState.emailFrequency !== originalState.emailFrequency) payload.emailFrequency = formState.emailFrequency
    if (formState.emailStartDate !== originalState.emailStartDate) payload.emailStartDate = formState.emailStartDate || undefined
    if (formState.emailEndDate !== originalState.emailEndDate) payload.emailEndDate = formState.emailEndDate || undefined

    return payload
  }, [formState, originalState])

  // Form validation
  const validate = useCallback(() => {
    const errors: Partial<Record<keyof StreamFormState, string>> = {}

    if (!formState.name.trim()) {
      errors.name = 'Stream name is required'
    }

    if (!formState.managerId) {
      errors.managerId = 'Stream manager is required'
    }

    if (formState.startDate && formState.endDate && new Date(formState.startDate) >= new Date(formState.endDate)) {
      errors.endDate = 'End date must be after start date'
    }

    if (formState.emailStartDate && formState.emailEndDate && new Date(formState.emailStartDate) >= new Date(formState.emailEndDate)) {
      errors.emailEndDate = 'Email end date must be after email start date'
    }

    return errors
  }, [formState])

  const isValid = useMemo(() => {
    const errors = validate()
    return Object.keys(errors).length === 0
  }, [validate])

  return {
    formState,
    originalState,
    updateField,
    updateMultipleFields,
    resetForm,
    clearForm,
    hasChanges,
    getFormPayload,
    validate,
    isValid,
  }
}