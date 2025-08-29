// hooks/use-employee-operations.ts
import { useState, useCallback, useMemo } from 'react'
import { useUpdateMemberStatus, useRemoveMember, type Employee, type Stream } from './use-streams'

interface UseEmployeeOperationsProps {
  orgSlug: string | undefined
  streamId: string | null
  stream: Stream | undefined
}

interface UseEmployeeOperationsReturn {
  employeeToRemove: Employee | null
  selectedStreamEmployees: (Employee & { membershipStatus?: string })[]
  isUpdatingMember: boolean
  isRemovingMember: boolean
  handleStatusToggle: (employeeId: string, newStatus: boolean) => void
  setEmployeeToRemove: (employee: Employee | null) => void
  handleConfirmRemove: () => Promise<void>
}

export function useEmployeeOperations({
  orgSlug,
  streamId,
  stream
}: UseEmployeeOperationsProps): UseEmployeeOperationsReturn {
  const [employeeToRemove, setEmployeeToRemove] = useState<Employee | null>(null)

  // Mutations
  const updateMemberStatusMutation = useUpdateMemberStatus(orgSlug, streamId)
  const removeMemberMutation = useRemoveMember(orgSlug, streamId)

  // Derived data
  const selectedStreamEmployees = useMemo(() => {
    if (!stream?.members) return []
    return stream.members.map(member => ({
      ...member.user,
      membershipStatus: member.status
    }))
  }, [stream?.members])

  // Handlers
  const handleStatusToggle = useCallback((employeeId: string, newStatus: boolean) => {
    const status = newStatus ? "ACTIVE" : "NON_ACTIVE"
    updateMemberStatusMutation.mutate({ employeeId, status })
  }, [updateMemberStatusMutation])

  const handleConfirmRemove = useCallback(async () => {
    if (!employeeToRemove) return
    
    return new Promise<void>((resolve, reject) => {
      removeMemberMutation.mutate(employeeToRemove.id, {
        onSuccess: () => {
          setEmployeeToRemove(null)
          resolve()
        },
        onError: (error) => {
          reject(error)
        }
      })
    })
  }, [employeeToRemove, removeMemberMutation])

  return {
    employeeToRemove,
    selectedStreamEmployees,
    isUpdatingMember: updateMemberStatusMutation.isPending,
    isRemovingMember: removeMemberMutation.isPending,
    handleStatusToggle,
    setEmployeeToRemove,
    handleConfirmRemove,
  }
}