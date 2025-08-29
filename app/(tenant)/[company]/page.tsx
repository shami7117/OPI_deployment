"use client"

import * as React from "react"
import { usePathname, useParams } from "next/navigation"
import { PlusCircle, Building2, Users, FolderOpen, Mail, Calendar, MapPin, Phone, Globe, Loader2, Settings } from "lucide-react"
import { useCompanyApi } from "@/hooks/use-company-api"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CreateProjectDialog } from "@/components/create-project-dialog"
import { CreateStreamDialog } from "@/components/create-stream-dialog"
import { AddEmployeeDialog } from "@/components/add-employee-dialog"
import { EditOrganisationDialog } from "@/components/edit-organisation-dialog"

function OrganisationsPageContent() {
  const pathname = usePathname()
  const params = useParams()
  const companySlug = params?.company as string

  const { useCompanyQuery } = useCompanyApi(companySlug)
  
  // Dialog states
  const [isCreateProjectDialogOpen, setIsCreateProjectDialogOpen] = React.useState(false)
  const [isAddStreamDialogOpen, setIsAddStreamDialogOpen] = React.useState(false)
  const [isAddEmployeeDialogOpen, setIsAddEmployeeDialogOpen] = React.useState(false)
  const [isEditCompanyDialogOpen, setIsEditCompanyDialogOpen] = React.useState(false)
  const [userRole] = React.useState("ADMIN") // Replace with role from auth context

  // Fetch company data (now scoped by slug)
  const { data: companyData, isLoading, error } = useCompanyQuery()
  const company = companyData?.company

  if (isLoading) {
    return (
      <SidebarProvider>
        <SidebarInset>
          {/* <header className="flex h-16 shrink-0 items-center gap-2">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink href="/configurations">Configurations</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Organisations</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header> */}

          <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="flex items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span>Loading company data...</span>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  if (error) {
    return (
      <SidebarProvider>
        <SidebarInset>
          {/* <header className="flex h-16 shrink-0 items-center gap-2">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink href="/configurations">Configurations</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Organisations</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header> */}

          <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-red-600">Error Loading Company</CardTitle>
                <CardDescription>
                  There was an error loading your company data. Please try refreshing the page.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  if (!company) {
    return (
      <SidebarProvider>
        <SidebarInset>
          {/* <header className="flex h-16 shrink-0 items-center gap-2">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink href="/configurations">Configurations</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Organisations</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header> */}

          <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            <Card>
              <CardHeader>
                <CardTitle>No Company Found</CardTitle>
                <CardDescription>
                  You don't appear to be associated with any company. Please contact your administrator.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  const canManage = userRole === "ADMIN" || userRole === "OWNER" || userRole === "MANAGER"
  const canEditCompany = userRole === "ADMIN" || userRole === "OWNER"
  
  const statusColor = {
    ACTIVE: "bg-green-100 text-green-800 border-green-200",
    PAUSED: "bg-yellow-100 text-yellow-800 border-yellow-200",
    NON_ACTIVE: "bg-red-100 text-red-800 border-red-200"
  }

  return (
    <SidebarProvider>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2">
          {/* <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/configurations">Configurations</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Organisations</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div> */}

          <div className="ml-auto flex items-center gap-2 px-4">
            {/* Edit Company Button - Only for ADMIN/OWNER */}
            {canEditCompany && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setIsEditCompanyDialogOpen(true)}
                className="text-muted-foreground hover:text-foreground"
              >
                <Settings className="mr-2 h-4 w-4" />
                Edit Company
              </Button>
            )}
            
            {/* Management Buttons - For all managers */}
            {canManage && (
              <>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setIsAddEmployeeDialogOpen(true)}
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Employee
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setIsAddStreamDialogOpen(true)}
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Stream
                </Button>
                <Button 
                  size="sm"
                  onClick={() => setIsCreateProjectDialogOpen(true)}
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Project
                </Button>
              </>
            )}
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-6 p-4 pt-0">
          {/* Company Overview */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="md:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    {company.name}
                  </CardTitle>
                  <CardDescription>{company.sector}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={statusColor[company.status]}>{company.status}</Badge>
                  {canEditCompany && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsEditCompanyDialogOpen(true)}
                      className="h-8 w-8 p-0"
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {company.description && (
                    <p className="text-sm text-muted-foreground">{company.description}</p>
                  )}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Globe className="h-3 w-3" />
                        Website
                      </div>
                      <div className="font-medium">
                        {company.website ? (
                          <a 
                            href={company.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            {company.website}
                          </a>
                        ) : 'Not provided'}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        Onboarded
                      </div>
                      <div className="font-medium">
                        {new Date(company.onboardedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Quick Stats</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Active Projects</span>
                    <span className="font-medium">{company._count?.activeProjects ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Active Streams</span>
                    <span className="font-medium">{company._count?.activeStreams ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Active Employees</span>
                    <span className="font-medium">{company._count?.activeUsers ?? 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sales Person */}
          {company.salesPerson && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Sales Person
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">Name</div>
                    <div className="font-medium">
                      {company.salesPerson.firstName} {company.salesPerson.lastName}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Mail className="h-3 w-3" />
                      Email
                    </div>
                    <div className="font-medium">{company.salesPerson.email}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Phone className="h-3 w-3" />
                      Phone
                    </div>
                    <div className="font-medium">
                      {company.salesPerson.phoneNumber || 'Not provided'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Projects */}
          {company.projects && company.projects.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FolderOpen className="h-5 w-5" />
                  Active Projects ({company._count?.activeProjects ?? company.projects.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {company.projects.slice(0, 5).map((project) => (
                    <div key={project.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="space-y-1">
                        <div className="font-medium">{project.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Manager: {project.manager?.firstName || 'N/A'} {project.manager?.lastName || ''} • 
                          Priority: {project.priority?.toLowerCase() || 'medium'} • 
                          {project._count?.streams || 0} streams
                        </div>
                        {project.description && (
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {project.description}
                          </div>
                        )}
                      </div>
                      <Badge className={statusColor[project.status] || statusColor.ACTIVE}>{project.status}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Streams */}
          {company.streams && company.streams.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Active Streams ({company._count?.activeStreams ?? company.streams.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {company.streams.slice(0, 5).map((stream) => (
                    <div key={stream.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="space-y-1">
                        <div className="font-medium">{stream.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Project: {stream.project?.name || 'N/A'} • 
                          Manager: {stream.manager?.firstName || 'N/A'} {stream.manager?.lastName || ''} • 
                          {stream._count?.members || 0} members
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Frequency: {stream.emailFrequency?.replace('_', ' ').toLowerCase() || 'weekly'}
                        </div>
                      </div>
                      <Badge className={statusColor[stream.status] || statusColor.ACTIVE}>{stream.status}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Dialogs */}
        <CreateProjectDialog
          organisation={company}
          isOpen={isCreateProjectDialogOpen}
          onOpenChange={setIsCreateProjectDialogOpen}
        />
        <CreateStreamDialog
          organisation={company}
          isOpen={isAddStreamDialogOpen}
          onOpenChange={setIsAddStreamDialogOpen}
        />
        <AddEmployeeDialog
          organisation={company}
          isOpen={isAddEmployeeDialogOpen}
          onOpenChange={setIsAddEmployeeDialogOpen}
        />
        <EditOrganisationDialog
          organisation={company}
          isOpen={isEditCompanyDialogOpen}
          onOpenChange={setIsEditCompanyDialogOpen}
          companySlug={companySlug}
        />
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function OrganisationsPage() {
  return <OrganisationsPageContent />
}