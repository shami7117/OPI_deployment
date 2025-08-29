"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
// import { useCompany } from "@/app/context/company-context"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Company, Project, Stream, User } from "@/hooks/use-company-api" // Changed Employee to User
import { ChevronDown, ChevronRight } from "lucide-react"

interface CompanyProjectsTableProps {
  organisation: Company,
  isAdminView?: boolean,
  userRole?: string | null
}

const ITEMS_PER_PAGE = 5

// Sub-component for rendering the streams table
const StreamsSubTable = ({
  streams,
  employees,
  onStreamClick,
}: {
  streams: Stream[]
  employees: User[] // Changed Employee[] to User[]
  onStreamClick: (stream: Stream) => void
}) => {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "active":
        return "default"
      case "paused":
        return "secondary"
      case "inactive":
        return "outline"
      default:
        return "secondary"
    }
  }

  return (
    <div className="bg-muted/50 p-4">
      <h4 className="mb-2 text-sm font-semibold">Streams in this Project</h4>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Stream Name</TableHead>
            <TableHead>Change Manager</TableHead>
            <TableHead className="text-center">Employees</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {streams.map((stream) => {
            // Fixed: Use manager instead of changeManagerId
            const changeManager = stream.manager || employees.find((e) => e.id === stream.manager?.id)
            return (
              <TableRow key={stream.id} className="bg-muted/50 hover:bg-muted">
                <TableCell className="font-medium">
                  <button onClick={() => onStreamClick(stream)} className="cursor-pointer text-primary hover:underline">
                    {stream.name}
                  </button>
                </TableCell>
                <TableCell>
                  {changeManager ? (
                    <>
                      <div>{changeManager.name || `${changeManager.firstName || ''} ${changeManager.lastName || ''}`.trim()}</div>
                      <div className="text-xs text-muted-foreground">{changeManager.email}</div>
                    </>
                  ) : (
                    "N/A"
                  )}
                </TableCell>
                <TableCell className="text-center">
                  {stream.members?.length || stream._count?.members || 0}
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(stream.status)} className="capitalize">
                    {stream.status === "NON_ACTIVE" ? "Not Active" : stream.status}
                  </Badge>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

export function CompanyProjectsTable({ organisation, isAdminView = false, userRole }: CompanyProjectsTableProps) {
  const { projects, employees, streams } = organisation
  // const { setSelectedProjectId, setSelectedStreamId } = useCompany()
  const router = useRouter()
  const [currentPage, setCurrentPage] = React.useState(1)
  const [expandedProjectId, setExpandedProjectId] = React.useState<string | null>(null)

  const totalPages = Math.ceil((projects?.length || 0) / ITEMS_PER_PAGE)
  const paginatedProjects = projects?.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE) || []

  const handleProjectClick = (projectId: string) => {
    // setSelectedProjectId?.(projectId)
    router.push("/project")
  }

  const handleStreamClick = (stream: Stream) => {
    // setSelectedProjectId?.(stream.projectId)
    // setSelectedStreamId?.(stream.id)
    router.push("/streams")
  }

  const toggleExpand = (projectId: string) => {
    setExpandedProjectId(expandedProjectId === projectId ? null : projectId)
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "active":
        return "default"
      case "paused":
        return "secondary"
      case "inactive":
        return "outline"
      default:
        return "secondary"
    }
  }

  if (!projects || projects.length === 0) {
    return (
      <div className="mt-6 rounded-lg border border-dashed p-8 text-center">
        <p className="text-muted-foreground">This company has no projects.</p>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]"></TableHead>
              <TableHead>Project Name</TableHead>
              <TableHead>Change Manager</TableHead>
              <TableHead className="text-center">Employees</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedProjects.map((project) => {
              // Fixed: Use manager instead of changeManager
              const changeManager = project.manager || employees?.find((e) => e.id === project.manager?.id)
              const projectStreams = streams?.filter((s) => s.project.id === project.id) || project.streams || []
              const isExpanded = expandedProjectId === project.id

              return (
                <React.Fragment key={project.id}>
                  <TableRow>
                    <TableCell>
                      {projectStreams.length > 0 && (
                        <Button variant="ghost" size="icon" onClick={() => toggleExpand(project.id)}>
                          {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                          <span className="sr-only">Toggle streams</span>
                        </Button>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">
                      <button
                        onClick={() => handleProjectClick(project.id)}
                        className="cursor-pointer text-primary hover:underline"
                      >
                        {project.name}
                      </button>
                    </TableCell>
                    <TableCell>
                      {changeManager ? (
                        <>
                          <div>
                            {changeManager.name || 
                             `${changeManager.firstName || ''} ${changeManager.lastName || ''}`.trim() ||
                             'N/A'}
                          </div>
                          <div className="text-xs text-muted-foreground">{changeManager.email}</div>
                        </>
                      ) : (
                        <div className="text-xs text-muted-foreground">Not Assigned</div>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {project._count?.streams || 0}
                    </TableCell>
                    <TableCell>
                      {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    <TableCell>
                      {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(project.status)} className="capitalize">
                        {project.status === "NON_ACTIVE" ? "Not Active" : project.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                  {isExpanded && projectStreams.length > 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="p-0">
                        <StreamsSubTable
                          streams={projectStreams}
                          employees={employees || []}
                          onStreamClick={handleStreamClick}
                        />
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              )
            })}
          </TableBody>
        </Table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-end space-x-4 py-4">
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </>
  )
}