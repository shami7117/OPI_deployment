"use client"

import { useRouter } from "next/navigation"
import { useCompany } from "@/app/context/company-context"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface StreamManager {
  id: string
  firstName: string | null
  lastName: string | null
  name: string | null
  email: string
  jobTitle: string | null
}

interface Stream {
  id: string
  name: string
  description: string | null
  startDate: string | null
  endDate: string | null
  status: string
  projectId: string
  manager: StreamManager
  _count: {
    members: number
  }
}

interface ProjectStreamsTableProps {
  streams: Stream[]
}

export function ProjectStreamsTable({ streams }: ProjectStreamsTableProps) {
  const router = useRouter()
  const { setSelectedProjectId, setSelectedStreamId } = useCompany()

  const handleStreamClick = (stream: Stream) => {
    setSelectedProjectId(stream.projectId)
    setSelectedStreamId(stream.id)
    router.push("/streams")
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      ACTIVE: { variant: "default" as const, label: "Active" },
      PAUSED: { variant: "secondary" as const, label: "Paused" },
      NON_ACTIVE: { variant: "outline" as const, label: "Inactive" }
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || 
                  { variant: "outline" as const, label: status }
    
    return (
      <Badge variant={config.variant}>
        {config.label}
      </Badge>
    )
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleDateString()
  }

  const getManagerDisplayName = (manager: StreamManager) => {
    if (manager.name) return manager.name
    if (manager.firstName || manager.lastName) {
      return `${manager.firstName || ''} ${manager.lastName || ''}`.trim()
    }
    return manager.email
  }

  if (!streams || streams.length === 0) {
    return (
      <Card>
        <CardContent className="flex h-32 items-center justify-center rounded-lg border-dashed">
          <p className="text-muted-foreground">This project has no streams.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Stream Name</TableHead>
                <TableHead>Manager</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead className="text-center">Active Members</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {streams.map((stream) => (
                <TableRow key={stream.id}>
                  <TableCell className="font-medium">
                    <button
                      onClick={() => handleStreamClick(stream)}
                      className="cursor-pointer text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded"
                    >
                      {stream.name}
                    </button>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {getManagerDisplayName(stream.manager)}
                      </div>
                      {stream.manager.jobTitle && (
                        <div className="text-sm text-muted-foreground">
                          {stream.manager.jobTitle}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(stream.status)}
                  </TableCell>
                  <TableCell>{formatDate(stream.startDate)}</TableCell>
                  <TableCell>{formatDate(stream.endDate)}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary">
                      {stream._count.members}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}