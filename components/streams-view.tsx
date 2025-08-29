"use client"

import * as React from "react"
import { Trash2, Save, Send, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useCompany } from "@/app/context/company-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import {
  useStream,
  useUpdateStream,
  useSendStreamEmails,
  useUpdateMemberStatus,
  useRemoveMember,
  type Employee,
} from "@/hooks/use-streams"
import { useStreamForm } from "@/hooks/use-stream-form"
import { useStreamSelection } from "@/hooks/use-stream-selection"
import { useProjectsAndStreams } from "@/hooks/use-projects-and-streams"

// Separate components for better organization
const StreamSelector = ({ 
  activeProjects, 
  availableStreams, 
  selectedProjectId, 
  selectedStreamId,
  handleProjectSelect,
  handleStreamSelect 
}: {
  activeProjects: any[]
  availableStreams: any[]
  selectedProjectId: string | null
  selectedStreamId: string | null
  handleProjectSelect: (id: string) => void
  handleStreamSelect: (id: string) => void
}) => (
  <div className="flex flex-col gap-2 sm:flex-row">
    <div className="w-full sm:w-auto sm:min-w-[200px]">
      <Label htmlFor="project-select" className="text-xs text-muted-foreground">
        Project
      </Label>
      <Select value={selectedProjectId || ""} onValueChange={handleProjectSelect}>
        <SelectTrigger id="project-select">
          <SelectValue placeholder="Select a project" />
        </SelectTrigger>
        <SelectContent>
          {activeProjects.map((project) => (
            <SelectItem key={project.id} value={project.id}>
              {project.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
    <div className="w-full sm:w-auto sm:min-w-[200px]">
      <Label htmlFor="stream-select" className="text-xs text-muted-foreground">
        Stream
      </Label>
      <Select
        value={selectedStreamId || ""}
        onValueChange={handleStreamSelect}
        disabled={!selectedProjectId || availableStreams.length === 0}
      >
        <SelectTrigger id="stream-select">
          <SelectValue placeholder="Select a stream" />
        </SelectTrigger>
        <SelectContent>
          {availableStreams.map((stream: any) => (
            <SelectItem key={stream.id} value={stream.id}>
              {stream.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  </div>
)

const LoadingCard = ({ message }: { message: string }) => (
  <Card>
    <CardContent className="flex h-48 items-center justify-center">
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        <p className="text-muted-foreground">{message}</p>
      </div>
    </CardContent>
  </Card>
)

const ErrorCard = ({ error }: { error: Error }) => (
  <Card>
    <CardContent className="flex h-48 items-center justify-center">
      <div className="text-center">
        <p className="text-destructive font-medium">Error loading stream</p>
        <p className="text-muted-foreground text-sm">{error.message}</p>
      </div>
    </CardContent>
  </Card>
)

const EmptyStateCard = ({ selectedProjectId }: { selectedProjectId: string | null }) => (
  <Card>
    <CardContent className="flex h-48 items-center justify-center rounded-lg border border-dashed">
      <p className="text-muted-foreground">
        {!selectedProjectId
          ? "Please select a project to see its streams."
          : "This project has no streams. Select another project or create a new stream."}
      </p>
    </CardContent>
  </Card>
)

const StreamDetailsCard = ({
  formState,
  updateField,
  hasChanges,
  validationErrors,
  changeManagers,
  handleDateChange,
}: {
  formState: any
  updateField: (field: string, value: any) => void
  hasChanges: boolean
  validationErrors: any
  changeManagers: Employee[]
  handleDateChange: (field: string) => (date: Date | undefined) => void
}) => (
  <Card>
    <CardHeader>
      <CardTitle>Stream Details</CardTitle>
      {hasChanges && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="h-2 w-2 bg-orange-500 rounded-full" />
          Unsaved changes
        </div>
      )}
    </CardHeader>
    <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="stream-name">Stream Name</Label>
        <Input
          id="stream-name"
          value={formState.name}
          onChange={(e) => updateField("name", e.target.value)}
          className={validationErrors.name ? "border-destructive" : ""}
        />
        {validationErrors.name && (
          <p className="text-sm text-destructive">{validationErrors.name}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="stream-manager">Stream Change Manager</Label>
        <Select
          value={formState.managerId}
          onValueChange={(value) => updateField("managerId", value)}
        >
          <SelectTrigger className={validationErrors.managerId ? "border-destructive" : ""}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {changeManagers.map((manager) => (
              <SelectItem key={manager.id} value={manager.id}>
                {manager.name || `${manager.firstName} ${manager.lastName}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {validationErrors.managerId && (
          <p className="text-sm text-destructive">{validationErrors.managerId}</p>
        )}
      </div>
      <div className="col-span-1 space-y-2 md:col-span-2">
        <Label htmlFor="stream-details">Details</Label>
        <Textarea
          id="stream-details"
          value={formState.description}
          onChange={(e) => updateField("description", e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label>Start Date</Label>
        <DatePicker
          date={formState.startDate ? new Date(formState.startDate) : undefined}
          setDate={handleDateChange('startDate')}
        />
      </div>
      <div className="space-y-2">
        <Label>End Date</Label>
        <DatePicker
          date={formState.endDate ? new Date(formState.endDate) : undefined}
          setDate={handleDateChange('endDate')}
        />
        {validationErrors.endDate && (
          <p className="text-sm text-destructive">{validationErrors.endDate}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label>Status</Label>
        <Select 
          value={formState.status} 
          onValueChange={(value: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE') => updateField("status", value)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="PAUSED">Paused</SelectItem>
            <SelectItem value="NON_ACTIVE">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </CardContent>
  </Card>
)

const EmailNotificationsCard = ({
  formState,
  updateField,
  hasChanges,
  validationErrors,
  handleDateChange,
  handleSaveChanges,
  handleSendNow,
  resetForm,
  updateStreamMutation,
  sendEmailsMutation,
  isValid,
}: {
  formState: any
  updateField: (field: string, value: any) => void
  hasChanges: boolean
  validationErrors: any
  handleDateChange: (field: string) => (date: Date | undefined) => void
  handleSaveChanges: () => void
  handleSendNow: () => void
  resetForm: () => void
  updateStreamMutation: any
  sendEmailsMutation: any
  isValid: boolean
}) => (
  <Card>
    <CardHeader>
      <CardTitle>Email Notifications</CardTitle>
    </CardHeader>
    <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="space-y-2">
        <Label>Email Trigger Frequency</Label>
        <Select
          value={formState.emailFrequency}
          onValueChange={(value: 'DAILY' | 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS') => 
            updateField("emailFrequency", value)
          }
        >
          <SelectTrigger>
            <SelectValue />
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
      </div>
      <div />
      <div className="space-y-2">
        <Label>Start Date of Sending Email</Label>
        <DatePicker
          date={formState.emailStartDate ? new Date(formState.emailStartDate) : undefined}
          setDate={handleDateChange('emailStartDate')}
        />
      </div>
      <div className="space-y-2">
        <Label>End Date of Sending Email</Label>
        <DatePicker
          date={formState.emailEndDate ? new Date(formState.emailEndDate) : undefined}
          setDate={handleDateChange('emailEndDate')}
        />
        {validationErrors.emailEndDate && (
          <p className="text-sm text-destructive">{validationErrors.emailEndDate}</p>
        )}
      </div>
    </CardContent>
    <CardFooter className="justify-between">
      <div className="flex gap-2">
        {hasChanges && (
          <Button 
            variant="ghost" 
            onClick={resetForm}
            disabled={updateStreamMutation.isPending}
          >
            Reset Changes
          </Button>
        )}
      </div>
      <div className="flex gap-2">
        <Button 
          variant="outline" 
          onClick={handleSaveChanges}
          disabled={updateStreamMutation.isPending || !hasChanges || !isValid}
        >
          {updateStreamMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Save className="mr-2 h-4 w-4" />
          Save Changes
        </Button>
        <Button 
          onClick={handleSendNow}
          disabled={sendEmailsMutation.isPending}
        >
          {sendEmailsMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Send className="mr-2 h-4 w-4" />
          Send Now
        </Button>
      </div>
    </CardFooter>
  </Card>
)

const EmployeesCard = ({
  selectedStreamEmployees,
  handleStatusToggle,
  setEmployeeToRemove,
  updateMemberStatusMutation,
  removeMemberMutation,
  slug
}: {
  selectedStreamEmployees: any[]
  handleStatusToggle: (id: string, status: boolean) => void
  setEmployeeToRemove: (employee: Employee) => void
  updateMemberStatusMutation: any
  removeMemberMutation: any
  slug:any
}) => {
  const router = useRouter()

  const handleEmployeeClick = (userId: string) => {
    router.push(`/${slug}/tags/${userId}`)
  }

  return (
  <Card>
    <CardHeader>
      <CardTitle>Stream Employees</CardTitle>
    </CardHeader>
    <CardContent>
      {selectedStreamEmployees.length === 0 ? (
        <div className="flex h-32 items-center justify-center rounded-lg border border-dashed">
          <p className="text-muted-foreground">No employees assigned to this stream</p>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {selectedStreamEmployees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell 
                    className="flex items-center gap-3 font-medium cursor-pointer hover:text-primary hover:underline"
                    onClick={() => handleEmployeeClick(employee.id)}
                  >
                    <Avatar>
                      <AvatarImage 
                        src={employee.image || "/placeholder.svg"} 
                        alt={employee.name || `${employee.firstName} ${employee.lastName}`} 
                      />
                      <AvatarFallback>
                        {(employee.name || employee.firstName || 'U').charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {employee.name || `${employee.firstName} ${employee.lastName}`}
                  </TableCell>
                  <TableCell>{employee.email}</TableCell>
                  <TableCell>
                    <Badge variant={employee.membershipStatus === "ACTIVE" ? "default" : "secondary"}>
                      {employee.membershipStatus?.toLowerCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-4">
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`status-switch-${employee.id}`} className="text-xs">
                          {employee.membershipStatus === "ACTIVE" ? "Active" : "Inactive"}
                        </Label>
                        <Switch
                          id={`status-switch-${employee.id}`}
                          checked={employee.membershipStatus === "ACTIVE"}
                          onCheckedChange={(checked) => handleStatusToggle(employee.id, checked)}
                          disabled={updateMemberStatusMutation.isPending}
                        />
                        {updateMemberStatusMutation.isPending && (
                          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setEmployeeToRemove(employee)}
                        disabled={removeMemberMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Remove from stream</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </CardContent>
  </Card>
  )
}

// Main component
export function StreamsView({slug}: {slug: any}) {
  const {
    selectedOrganisation,
  } = useCompany()

  const [employeeToRemove, setEmployeeToRemove] = React.useState<Employee | null>(null)

  // Use the new API-based hook
  const {
    activeProjects,
    availableStreams,
    changeManagers,
    selectedProjectId,
    selectedStreamId,
    handleProjectSelect,
    handleStreamSelect,
    isLoading: dataLoading,
    error: dataError,
  } = useProjectsAndStreams(slug || null)
  console.log("selectedProjectId, selectedStreamId", selectedProjectId, selectedStreamId)

  // API hooks
  const { data: stream, isLoading, error } = useStream(slug, selectedStreamId)
  const updateStreamMutation = useUpdateStream(slug, selectedStreamId)
  const sendEmailsMutation = useSendStreamEmails(slug, selectedStreamId)
  const updateMemberStatusMutation = useUpdateMemberStatus(slug, selectedStreamId)
  const removeMemberMutation = useRemoveMember(slug, selectedStreamId)
  console.log("stream", stream)
  console.log("stream error", error)
  // Form management
  const {
    formState,
    updateField,
    hasChanges,
    getFormPayload,
    validate,
    isValid,
    resetForm
  } = useStreamForm(stream)

  // Derived data
  const selectedStreamEmployees = React.useMemo(() => {
    if (!stream?.members) return []
    return stream.members.map(member => ({
      ...member.user,
      membershipStatus: member.status
    }))
  }, [stream?.members])

  const validationErrors = React.useMemo(() => validate(), [validate])
  console.log("selectedStreamEmployees", selectedStreamEmployees)
  // Event handlers
  const handleSaveChanges = React.useCallback(async () => {
    if (!isValid || !hasChanges) return
    const payload = getFormPayload()
    updateStreamMutation.mutate(payload)
  }, [isValid, hasChanges, getFormPayload, updateStreamMutation])

  const handleSendNow = React.useCallback(() => {
    sendEmailsMutation.mutate()
  }, [sendEmailsMutation])

  const handleStatusToggle = React.useCallback((employeeId: string, newStatus: boolean) => {
    const status = newStatus ? "ACTIVE" : "NON_ACTIVE"
    updateMemberStatusMutation.mutate({ employeeId, status })
  }, [updateMemberStatusMutation])

  const handleConfirmRemove = React.useCallback(() => {
    if (!employeeToRemove) return
    
    removeMemberMutation.mutate(employeeToRemove.id, {
      onSuccess: () => {
        setEmployeeToRemove(null)
      }
    })
  }, [employeeToRemove, removeMemberMutation])

  const handleDateChange = React.useCallback((field: 'startDate' | 'endDate' | 'emailStartDate' | 'emailEndDate') => 
    (date: Date | undefined) => {
      updateField(field, date?.toISOString() || '')
    }, [updateField])

  // Early returns
  if (!selectedOrganisation) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Organisation Selected</CardTitle>
        </CardHeader>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-bold">Manage Stream</h2>
          <StreamSelector
            activeProjects={activeProjects}
            availableStreams={availableStreams}
            selectedProjectId={selectedProjectId}
            selectedStreamId={selectedStreamId}
            handleProjectSelect={handleProjectSelect}
            handleStreamSelect={handleStreamSelect}
          />
        </div>

        {/* Error State */}
        {error && <ErrorCard error={error} />}

        {/* Loading State */}
        {isLoading && <LoadingCard message="Loading stream details..." />}

        {/* Main Content */}
        {!isLoading && !error && (
          selectedStreamId && stream ? (
            <>
              <StreamDetailsCard
                formState={formState}
                updateField={updateField}
                hasChanges={hasChanges}
                validationErrors={validationErrors}
                changeManagers={changeManagers}
                handleDateChange={handleDateChange}
              />

              <EmailNotificationsCard
                formState={formState}
                updateField={updateField}
                hasChanges={hasChanges}
                validationErrors={validationErrors}
                handleDateChange={handleDateChange}
                handleSaveChanges={handleSaveChanges}
                handleSendNow={handleSendNow}
                resetForm={resetForm}
                updateStreamMutation={updateStreamMutation}
                sendEmailsMutation={sendEmailsMutation}
                isValid={isValid}
              />

              <EmployeesCard
                slug={slug}
                selectedStreamEmployees={selectedStreamEmployees}
                handleStatusToggle={handleStatusToggle}
                setEmployeeToRemove={setEmployeeToRemove}
                updateMemberStatusMutation={updateMemberStatusMutation}
                removeMemberMutation={removeMemberMutation}
              />
            </>
          ) : (
            <EmptyStateCard selectedProjectId={selectedProjectId} />
          )
        )}
      </div>
      
      {/* Remove Employee Dialog */}
      <AlertDialog open={!!employeeToRemove} onOpenChange={(open) => !open && setEmployeeToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove <span className="font-semibold">
                {employeeToRemove?.name || `${employeeToRemove?.firstName} ${employeeToRemove?.lastName}`}
              </span> from this stream. They will not be deleted from the platform. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              onClick={() => setEmployeeToRemove(null)}
              disabled={removeMemberMutation.isPending}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmRemove}
              disabled={removeMemberMutation.isPending}
            >
              {removeMemberMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}