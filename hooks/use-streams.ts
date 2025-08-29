// hooks/use-streams.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/hooks/use-toast'

// Types
export interface Employee {
  id: string
  name?: string
  firstName?: string
  lastName?: string
  email: string
  role: 'EMPLOYEE' | 'MANAGER' | 'ADMIN' | 'OWNER'
  jobTitle?: string
  image?: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  membershipStatus?: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
}

export interface StreamMember {
  userId: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  user: Employee
}

export interface Stream {
  id: string
  name: string
  description?: string
  startDate?: string
  endDate?: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  projectId: string
  managerId: string
  emailFrequency: 'DAILY' | 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS'
  emailStartDate?: string
  emailEndDate?: string
  members?: StreamMember[]
}

export interface Project {
  id: string
  name: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
}

export interface UpdateStreamPayload {
  name?: string
  description?: string
  startDate?: string
  endDate?: string
  status?: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  managerId?: string
  emailFrequency?: 'DAILY' | 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS'
  emailStartDate?: string
  emailEndDate?: string
}

export interface UpdateMemberStatusPayload {
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
}

// API functions
const streamApi = {
  fetchStream: async (orgSlug: string, streamId: string): Promise<Stream> => {
    const response = await fetch(`/api/${orgSlug}/streams/${streamId}`)
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to fetch stream details')
    }
    const { stream } = await response.json()
    return stream
  },

  updateStream: async (orgSlug: string, streamId: string, data: UpdateStreamPayload): Promise<{ stream: Stream; message: string }> => {
    const response = await fetch(`/api/${orgSlug}/streams/${streamId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to update stream')
    }
    return response.json()
  },

  sendEmails: async (orgSlug: string, streamId: string): Promise<{ message: string }> => {
    const response = await fetch(`/api/${orgSlug}/streams/${streamId}/send-emails`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to send emails')
    }
    return response.json()
  },

  updateMemberStatus: async (
    orgSlug: string, 
    streamId: string, 
    employeeId: string, 
    data: UpdateMemberStatusPayload
  ): Promise<{ message: string }> => {
    const response = await fetch(`/api/${orgSlug}/streams/${streamId}/members/${employeeId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to update member status')
    }
    return response.json()
  },

  removeMember: async (orgSlug: string, streamId: string, employeeId: string): Promise<{ message: string }> => {
    const response = await fetch(`/api/${orgSlug}/streams/${streamId}/members/${employeeId}`, {
      method: 'DELETE'
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to remove member')
    }
    return response.json()
  }
}

// Custom hooks
export function useStream(orgSlug: string | undefined, streamId: string | null) {
  return useQuery({
    queryKey: ['stream', orgSlug, streamId],
    queryFn: () => streamApi.fetchStream(orgSlug!, streamId!),
    enabled: !!(orgSlug && streamId),
    staleTime: 30000, // 30 seconds
  })
}

export function useUpdateStream(orgSlug: string | undefined, streamId: string | null) {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: UpdateStreamPayload) => streamApi.updateStream(orgSlug!, streamId!, data),
    onSuccess: (data) => {
      // Update the cache with new stream data
      queryClient.setQueryData(['stream', orgSlug, streamId], data.stream)
      
      toast({
        title: "Success",
        description: data.message || "Stream updated successfully"
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
    }
  })
}

export function useSendStreamEmails(orgSlug: string | undefined, streamId: string | null) {
  const { toast } = useToast()

  return useMutation({
    mutationFn: () => streamApi.sendEmails(orgSlug!, streamId!),
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: data.message || "Emails sent successfully"
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
    }
  })
}

export function useUpdateMemberStatus(orgSlug: string | undefined, streamId: string | null) {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ employeeId, status }: { employeeId: string; status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE' }) =>
      streamApi.updateMemberStatus(orgSlug!, streamId!, employeeId, { status }),
    onSuccess: (data, variables) => {
      // Optimistically update the cache
      queryClient.setQueryData(['stream', orgSlug, streamId], (oldData: Stream | undefined) => {
        if (!oldData) return oldData
        return {
          ...oldData,
          members: oldData.members?.map(member =>
            member.userId === variables.employeeId
              ? { ...member, status: variables.status }
              : member
          )
        }
      })

      toast({
        title: "Status Updated",
        description: data.message || `Member status updated to ${variables.status.toLowerCase()}`
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
    }
  })
}

export function useRemoveMember(orgSlug: string | undefined, streamId: string | null) {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (employeeId: string) => streamApi.removeMember(orgSlug!, streamId!, employeeId),
    onSuccess: (data, employeeId) => {
      // Optimistically update the cache
      queryClient.setQueryData(['stream', orgSlug, streamId], (oldData: Stream | undefined) => {
        if (!oldData) return oldData
        return {
          ...oldData,
          members: oldData.members?.filter(member => member.userId !== employeeId)
        }
      })

      toast({
        title: "Member Removed",
        description: data.message || "Member has been removed from the stream"
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
    }
  })
}