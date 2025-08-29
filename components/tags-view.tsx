"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useParams } from "next/navigation"
import { useCompanyApi } from "@/hooks/use-company-api"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import { AlertTriangle, ArrowLeft, X, Loader2, Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useUserTags } from "@/hooks/use-user-tags"
import { useUserStatus } from "@/hooks/use-user-status"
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
import { Alert, AlertDescription } from "@/components/ui/alert"

const truncate = (str: string, num: number) => {
  if (str.length <= num) {
    return str
  }
  return str.slice(0, num) + "..."
}

function TagsPageSkeleton() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex items-center gap-4">
        <Skeleton className="h-9 w-20" />
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-1">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Skeleton className="h-16 w-16 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-24" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-24" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Skeleton className="h-10 flex-1" />
                <Skeleton className="h-10 w-16" />
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-8 lg:col-span-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="rounded-lg border p-4 space-y-2">
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export function TagsPageUpdated() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  
  const [tagInput, setTagInput] = React.useState("")
  const [showStatusConfirmDialog, setShowStatusConfirmDialog] = React.useState(false)
  const [showTagDeleteDialog, setShowTagDeleteDialog] = React.useState(false)
  const [tagToDelete, setTagToDelete] = React.useState<string>("")
  const [pendingStatusChange, setPendingStatusChange] = React.useState<{
    employeeId: string
    newStatus: boolean
    employeeName: string
  } | null>(null)

  // Extract params
  const userId = params?.userId as string
  const companySlug = params?.company as string

  // Initialize API hooks
  const companyApi = useCompanyApi(companySlug)
  
  // Queries
  const { data: companyData, isLoading: companyLoading, error: companyError } = companyApi.useCompanyQuery()
  const { data: projectsData, isLoading: projectsLoading } = companyApi.useProjectsQuery()
  const { data: streamsData, isLoading: streamsLoading } = companyApi.useStreamsQuery()

  // Custom hooks
  const { tags, isLoading: tagsLoading, addingTag, removingTag, addTag, removeTag } = useUserTags(userId)
  const { updateStatus, isLoading: statusLoading } = useUserStatus()

  // Validation and error handling
  const isLoading = companyLoading || projectsLoading || streamsLoading
  const error = companyError

  if (isLoading) {
    return <TagsPageSkeleton />
  }

  if (error || !companyData?.company || !userId) {
    return (
      <div className="container mx-auto py-8">
        <Alert variant="destructive" className="max-w-md mx-auto">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {error?.message || "Failed to load user data. Please try again."}
          </AlertDescription>
        </Alert>
        <div className="flex justify-center mt-4">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    )
  }

  // Find current user in company data
  const currentUser = companyData.company.users?.find((user) => user.id === userId) || 
                     companyData.company.employees?.find((user) => user.id === userId)

  if (!currentUser) {
    return (
      <div className="container mx-auto py-8">
        <Alert variant="destructive" className="max-w-md mx-auto">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Employee not found in the selected organisation.
          </AlertDescription>
        </Alert>
        <div className="flex justify-center mt-4">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    )
  }

  // Get user's streams and projects
  const allStreams = streamsData?.streams || companyData.company.streams || []
  const allProjects = projectsData?.projects || companyData.company.projects || []

  // Filter streams where user is a member
  const userStreams = allStreams.filter((stream) => {
    if (stream.members) {
      return stream.members.some(member => member.userId === currentUser.id && member.status === "ACTIVE")
    }
    return false
  }).filter(stream => stream.status === "ACTIVE")

  // Get projects where user is involved (either as manager or through streams)
  const userProjectIds = new Set(userStreams.map((s) => s.project?.id ))
  
  // Add projects where user is the manager
  allProjects.forEach((p) => {
    if (p.manager?.id === currentUser.id) {
      userProjectIds.add(p.id)
    }
  })

  const userProjects = allProjects.filter(
    (project) => project.status === "ACTIVE" && userProjectIds.has(project.id)
  )

  const handleTagSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const trimmedTag = tagInput.trim()

    // Basic validation
    if (!trimmedTag) {
      toast({
        title: "Invalid Tag",
        description: "Tag cannot be empty.",
        variant: "destructive",
      })
      return
    }

    if (!trimmedTag.startsWith("#")) {
      toast({
        title: "Invalid Tag",
        description: "Tag must start with # symbol.",
        variant: "destructive",
      })
      return
    }

    if (trimmedTag.length < 2) {
      toast({
        title: "Invalid Tag",
        description: "Tag must have at least one character after #.",
        variant: "destructive",
      })
      return
    }

    // Check for duplicate tags (case-insensitive)
    if (tags.some(tag => tag.name.toLowerCase() === trimmedTag.toLowerCase())) {
      toast({
        title: "Duplicate Tag",
        description: "This tag already exists.",
        variant: "destructive",
      })
      return
    }

    const success = await addTag(trimmedTag)
    if (success) {
      setTagInput("")
    }
  }

  const handleTagRemoveClick = (tagName: string) => {
    setTagToDelete(tagName)
    setShowTagDeleteDialog(true)
  }

  const confirmTagDelete = async () => {
    if (!tagToDelete) return
    
    const success = await removeTag(tagToDelete)
    if (success) {
      setTagToDelete("")
      setShowTagDeleteDialog(false)
    }
  }

  const handleProjectClick = (projectId: string) => {
    router.push(`/${companySlug}/projects/${projectId}`)
  }

  const handleStreamClick = (streamId: string, projectId: string) => {
    router.push(`/${companySlug}/projects/${projectId}/streams/${streamId}`)
  }

  const handleStatusToggle = (employeeId: string, newStatus: boolean) => {
    setPendingStatusChange({
      employeeId,
      newStatus,
      employeeName: currentUser.name || currentUser.email
    })
    setShowStatusConfirmDialog(true)
  }

  const confirmStatusChange = async () => {
    if (!pendingStatusChange) return

    const status = pendingStatusChange.newStatus ? "ACTIVE" : "NON_ACTIVE"
    const success = await updateStatus(pendingStatusChange.employeeId, status)
    
    if (success) {
      // Invalidate company data to refresh user status
      companyApi.invalidateAllQueries()
    }
    
    setShowStatusConfirmDialog(false)
    setPendingStatusChange(null)
  }

  // Handle name display
  const displayName = currentUser.name || `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.email
  const firstName = currentUser.firstName || currentUser.name?.split(" ")[0] || ""
  const lastName = currentUser.lastName || currentUser.name?.split(" ").slice(1).join(" ") || ""

  return (
    <div className="container mx-auto pb-8">
      {/* Header with Back Button */}
      <div className="mb-6 flex flex-col justify-start items-start gap-4">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Employee Profile</h1>
          <p className="text-sm text-muted-foreground">
            Manage {displayName}'s profile and work assignments
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: User Details & Tags */}
        <div className="space-y-8 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Employee Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={currentUser?.image || "/placeholder.svg"} alt={displayName} />
                  <AvatarFallback>{displayName.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{displayName}</h3>
                  {currentUser.jobTitle && (
                    <p className="text-sm text-muted-foreground">{currentUser.jobTitle}</p>
                  )}
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>First Name</Label>
                  <p className="font-medium">{firstName || "N/A"}</p>
                </div>
                <div>
                  <Label>Last Name</Label>
                  <p className="font-medium">{lastName || "N/A"}</p>
                </div>
                {currentUser.department && (
                  <div className="col-span-2">
                    <Label>Department</Label>
                    <p className="font-medium">{currentUser.department}</p>
                  </div>
                )}
                <div className="col-span-2">
                  <Label>Role</Label>
                  <p className="font-medium capitalize">{currentUser.role.toLowerCase().replace('_', ' ')}</p>
                </div>
                <div className="col-span-2">
                  <Label>Status</Label>
                  <div className="flex items-center space-x-2 pt-1">
                    <Switch
                      id={`status-switch-${currentUser.id}`}
                      checked={currentUser.status === "ACTIVE"}
                      onCheckedChange={(checked) => handleStatusToggle(currentUser.id, checked)}
                      disabled={statusLoading}
                    />
                    <Label htmlFor={`status-switch-${currentUser.id}`} className="text-sm font-normal capitalize">
                      {statusLoading ? "Updating..." : currentUser.status.toLowerCase()}
                    </Label>
                    {statusLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
              <CardDescription>Personal tags to organize work.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleTagSubmit} className="flex gap-2 mb-4">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="Add a tag, e.g., #review"
                  disabled={addingTag}
                />
                <Button type="submit" disabled={addingTag || !tagInput.trim()}>
                  {addingTag ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                </Button>
              </form>
              
              <div className="flex flex-wrap gap-2">
                {tagsLoading ? (
                  <div className="flex gap-2">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-6 w-20" />
                    ))}
                  </div>
                ) : tags.length > 0 ? (
                  tags.map((tag) => (
                    <Badge key={tag.id} variant="secondary" className="flex items-center gap-1">
                      {tag.name}
                      <button 
                        onClick={() => handleTagRemoveClick(tag.name)} 
                        className="rounded-full hover:bg-muted p-0.5"
                        disabled={removingTag === tag.name}
                      >
                        {removingTag === tag.name ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <X className="h-3 w-3" />
                        )}
                        <span className="sr-only">Remove tag</span>
                      </button>
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No tags added yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Projects & Streams */}
        <div className="space-y-8 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Active Projects & Streams</CardTitle>
              <CardDescription>All active projects and streams this employee is a member of.</CardDescription>
            </CardHeader>
            <CardContent>
              {userProjects.length > 0 ? (
                <div className="space-y-4">
                  {userProjects.map((project) => {
                    const streamsInProject = userStreams.filter((stream) => 
                      (stream.project?.id ) === project.id
                    )
                    return (
                      <div key={project.id} className="rounded-lg border p-4">
                        <button
                          onClick={() => handleProjectClick(project.id)}
                          className="text-left text-lg font-semibold text-primary hover:underline"
                        >
                          {project.name}
                        </button>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {project.description ? truncate(project.description, 100) : "No description available"}
                        </p>
                        {project.manager && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Manager: {project.manager.name || project.manager.email}
                          </p>
                        )}
                        {streamsInProject.length > 0 && (
                          <div className="mt-4 space-y-2 border-t pt-4">
                            <h4 className="font-medium">Streams in this Project</h4>
                            <div className="space-y-2">
                              {streamsInProject.map((stream) => (
                                <div
                                  key={stream.id}
                                  className="ml-4 rounded-md border-l-2 border-border p-2 pl-3 transition-colors hover:bg-muted/50"
                                >
                                  <button
                                    onClick={() => handleStreamClick(stream.id, stream.project?.id )}
                                    className="text-left font-medium text-primary hover:underline"
                                  >
                                    {stream.name}
                                  </button>
                                  <p className="text-xs text-muted-foreground">
                                    {stream.description ? truncate(stream.description, 100) : "No description available"}
                                  </p>
                                  {stream.manager && (
                                    <p className="text-xs text-muted-foreground">
                                      Manager: {stream.manager.name || stream.manager.email}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">This employee is not assigned to any active projects.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Status Change Confirmation Dialog */}
      <AlertDialog open={showStatusConfirmDialog} onOpenChange={setShowStatusConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Status Change</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to change {pendingStatusChange?.employeeName}'s status to{" "}
              <strong>{pendingStatusChange?.newStatus ? "active" : "inactive"}</strong>?
              {!pendingStatusChange?.newStatus && (
                <>
                  <br />
                  <br />
                  <span className="text-amber-600">
                    Setting the status to inactive will remove the employee from all active projects and streams.
                  </span>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={statusLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmStatusChange}
              disabled={statusLoading}
              className={!pendingStatusChange?.newStatus ? "bg-destructive hover:bg-destructive/90" : ""}
            >
              {statusLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                "Confirm"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Tag Delete Confirmation Dialog */}
      <AlertDialog open={showTagDeleteDialog} onOpenChange={setShowTagDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Tag</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the tag <strong>"{tagToDelete}"</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel 
              disabled={removingTag === tagToDelete}
              onClick={() => {
                setTagToDelete("")
                setShowTagDeleteDialog(false)
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmTagDelete}
              disabled={removingTag === tagToDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              {removingTag === tagToDelete ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}