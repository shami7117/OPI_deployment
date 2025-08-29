"use client"

import * as React from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { EditPromptDialog } from "@/components/edit-prompt-dialog"
import { CreatePromptDialog } from "@/components/create-prompt-dialog"
import { usePrompts, type PromptWithRelations } from "@/hooks/use-prompts"
import { Loader2, Search, Trash2, Eye, MoreHorizontal } from "lucide-react"
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const ITEMS_PER_PAGE = 10

export function PromptTable() {
  const { 
    loading, 
    error, 
    fetchPrompts, 
    updatePrompt, 
    createPrompt,
    deletePrompt 
  } = usePrompts()

  const [prompts, setPrompts] = React.useState<PromptWithRelations[]>([])
  const [selectedPrompt, setSelectedPrompt] = React.useState<PromptWithRelations | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false)
  const [deletePromptId, setDeletePromptId] = React.useState<string | null>(null)
  
  // Filters and pagination
  const [currentPage, setCurrentPage] = React.useState(1)
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [pagination, setPagination] = React.useState({
    totalCount: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  })

  // Debounce search query
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
    }, 500)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Load prompts when filters change
  React.useEffect(() => {
    loadPrompts()
  }, [currentPage, statusFilter, debouncedSearch])

  const loadPrompts = async () => {
    const result = await fetchPrompts({
      page: currentPage,
      limit: ITEMS_PER_PAGE,
      status: statusFilter,
      search: debouncedSearch
    })

    if (result) {
      setPrompts(result.prompts)
      setPagination({
        totalCount: result.pagination.totalCount,
        totalPages: result.pagination.totalPages,
        hasNext: result.pagination.hasNext,
        hasPrev: result.pagination.hasPrev
      })
    }
  }

  const handleRowClick = (prompt: PromptWithRelations) => {
    setSelectedPrompt(prompt)
    setIsEditDialogOpen(true)
  }

  const handleSaveChanges = async (updatedPrompt: PromptWithRelations) => {
    if (!selectedPrompt) return

    const result = await updatePrompt(selectedPrompt.id, {
      name: updatedPrompt.name,
      content: updatedPrompt.content,
      status: updatedPrompt.status
    })

    if (result) {
      // Update the prompt in the local state
      setPrompts(prev => 
        prev.map(p => p.id === result.id ? result : p)
      )
      setIsEditDialogOpen(false)
      setSelectedPrompt(null)
    }
  }

  const handleStatusChange = async (promptId: string, checked: boolean) => {
    const prompt = prompts.find(p => p.id === promptId)
    if (!prompt) return

    const newStatus = checked ? "active" : "inactive"
    const result = await updatePrompt(promptId, {
      name: prompt.name,
      content: prompt.content,
      status: newStatus
    })

    if (result) {
      setPrompts(prev => 
        prev.map(p => p.id === result.id ? result : p)
      )
    }
  }

  const handleCreatePrompt = async (newPromptData: {
    name: string
    content: string
    status: 'active' | 'inactive' | 'paused'
    projectId?: string
  }) => {
    const result = await createPrompt(newPromptData)

    if (result) {
      setIsCreateDialogOpen(false)
      // Reload the first page to show the new prompt
      setCurrentPage(1)
      loadPrompts()
    }
  }

  const handleDeletePrompt = async (promptId: string) => {
    const success = await deletePrompt(promptId)
    
    if (success) {
      setDeletePromptId(null)
      // If we deleted the last item on the current page, go to previous page
      if (prompts.length === 1 && currentPage > 1) {
        setCurrentPage(prev => prev - 1)
      } else {
        loadPrompts()
      }
    }
  }

  const resetFilters = () => {
    setSearchQuery("")
    setStatusFilter("all")
    setCurrentPage(1)
  }

  const getStatusBadgeVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'active': return 'default'
      case 'paused': return 'outline'
      case 'inactive': return 'secondary'
      default: return 'secondary'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600'
      case 'paused': return 'text-yellow-600'
      case 'inactive': return 'text-gray-600'
      default: return 'text-gray-600'
    }
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-6 text-center">
        <p className="text-destructive">Error loading prompts: {error}</p>
        <Button onClick={loadPrompts} className="mt-4">
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <>
      {/* Filters and Search */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search prompts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-64"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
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

            {(searchQuery || statusFilter !== "all") && (
              <Button variant="outline" onClick={resetFilters}>
                Clear Filters
              </Button>
            )}
          </div>

          <Button onClick={() => setIsCreateDialogOpen(true)}>
            Create New Prompt
          </Button>
        </div>

        {/* Results info */}
        <div className="text-sm text-muted-foreground">
          {pagination.totalCount > 0 ? (
            <>Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, pagination.totalCount)} of {pagination.totalCount} prompts</>
          ) : (
            "No prompts found"
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Prompt Name</TableHead>
              <TableHead>Company Name</TableHead>
              <TableHead>Created Date</TableHead>
              <TableHead>Last Saved</TableHead>
              <TableHead>Last Saved By</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                  <p>Loading prompts...</p>
                </TableCell>
              </TableRow>
            ) : prompts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  {searchQuery || statusFilter !== "all" 
                    ? "No prompts match your current filters" 
                    : "No prompts found. Create your first prompt to get started."
                  }
                </TableCell>
              </TableRow>
            ) : (
              prompts.map((prompt) => (
                <TableRow key={prompt.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleRowClick(prompt)}>
                  <TableCell className="font-medium text-primary hover:underline">
                    <div className="flex flex-col">
                      <span>{prompt.name}</span>
                      {prompt.project && (
                        <Badge variant="outline" className="w-fit mt-1 text-xs">
                          {prompt.project.name}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{prompt.company.name}</TableCell>
                  <TableCell>
                    <div>{new Date(prompt.createdAt).toLocaleDateString()}</div>
                    <div className="text-xs text-muted-foreground">
                      by {prompt.createdBy.name || prompt.createdBy.email}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>{new Date(prompt.updatedAt).toLocaleDateString()}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(prompt.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {prompt?.lastUpdatedBy?.name || prompt?.lastUpdatedBy?.email}
                    </div>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id={`status-switch-${prompt.id}`}
                        checked={prompt.status === "active"}
                        onCheckedChange={(checked) => handleStatusChange(prompt.id, checked)}
                        aria-label={`Toggle status for ${prompt.name}`}
                        disabled={loading}
                      />
                      <Badge 
                        variant={getStatusBadgeVariant(prompt.status)} 
                        className={getStatusColor(prompt.status)}
                      >
                        {prompt.status.charAt(0).toUpperCase() + prompt.status.slice(1)}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleRowClick(prompt)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View/Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => setDeletePromptId(prompt.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between py-4">
          <div className="text-sm text-muted-foreground">
            Page {currentPage} of {pagination.totalPages}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => prev - 1)}
              disabled={!pagination.hasPrev || loading}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground px-2">
              {currentPage} / {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => prev + 1)}
              disabled={!pagination.hasNext || loading}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Edit Dialog */}
      {selectedPrompt && (
        <EditPromptDialog
          prompt={selectedPrompt}
          isOpen={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          onSave={handleSaveChanges}
        />
      )}

      {/* Create Dialog */}
      <CreatePromptDialog
        isOpen={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onCreate={handleCreatePrompt}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletePromptId} onOpenChange={() => setDeletePromptId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Prompt</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this prompt? This action cannot be undone and will permanently remove the prompt from your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletePromptId && handleDeletePrompt(deletePromptId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Prompt
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}