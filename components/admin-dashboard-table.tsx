"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Search, Filter, RefreshCw } from "lucide-react"
import { useDebounce } from "@/hooks/use-debounce"
import { useAdminDashboard, type AdminCompany } from "@/hooks/use-admin-dashboard"

const ITEMS_PER_PAGE = 10

export function AdminDashboardTable() {
  const router = useRouter()
  
  // Use the optimized admin dashboard hook
  const {
    companies,
    pagination,
    isLoading,
    isFetching,
    isError,
    error,
    filters,
    setSearch,
    setStatus,
    goToNextPage,
    goToPreviousPage,
    clearFilters,
    refetchCompanies,
  } = useAdminDashboard()
  
  // Local search state for immediate UI feedback
  const [localSearchTerm, setLocalSearchTerm] = React.useState(filters.search || "")
  const [localStatusFilter, setLocalStatusFilter] = React.useState(filters.status || "all")
  
  // Debounce search term to avoid too many API calls
  const debouncedSearchTerm = useDebounce(localSearchTerm, 400)

  // Update API filters when debounced values change
  React.useEffect(() => {
    if (debouncedSearchTerm !== filters.search) {
      setSearch(debouncedSearchTerm)
    }
  }, [debouncedSearchTerm, filters.search, setSearch])

  React.useEffect(() => {
    if (localStatusFilter !== filters.status) {
      setStatus(localStatusFilter)
    }
  }, [localStatusFilter, filters.status, setStatus])

  // Sync local state with external filter changes (e.g., from clearFilters)
  React.useEffect(() => {
    if (filters.search !== localSearchTerm) {
      setLocalSearchTerm(filters.search || "")
    }
  }, [filters.search])

  React.useEffect(() => {
    if (filters.status !== localStatusFilter) {
      setLocalStatusFilter(filters.status || "all")
    }
  }, [filters.status])

  // Handle row click navigation
  const handleRowClick = (company: AdminCompany) => {
    // Navigate to the company slug page
    router.push(`/${company.slug}`)
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "default"
      case "NON_ACTIVE":
        return "secondary"
      case "PAUSED":
        return "outline"
      default:
        return "secondary"
    }
  }

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "Active"
      case "NON_ACTIVE":
        return "Inactive"
      case "PAUSED":
        return "Paused"
      default:
        return status
    }
  }

  const handleClearFilters = () => {
    setLocalSearchTerm("")
    setLocalStatusFilter("all")
    clearFilters()
  }

  const handleRefresh = () => {
    refetchCompanies()
  }

  // Handle status change with callback to prevent loops
  const handleStatusChange = React.useCallback((value: string) => {
    setLocalStatusFilter(value)
  }, [])

  // Handle search change with callback
  const handleSearchChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchTerm(e.target.value)
  }, [])

  if (isError) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <p className="text-red-500 mb-4">
            Error: {error instanceof Error ? error.message : 'Failed to load companies'}
          </p>
          <Button onClick={handleRefresh} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters and Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search companies by name, sector, or sales person..."
            value={localSearchTerm}
            onChange={handleSearchChange}
            className="pl-10"
            disabled={isLoading}
          />
        </div>
        <Select 
          value={localStatusFilter} 
          onValueChange={handleStatusChange}
          disabled={isLoading}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="NON_ACTIVE">Inactive</SelectItem>
            <SelectItem value="PAUSED">Paused</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isFetching}
          className="w-full sm:w-auto"
        >
          {isFetching ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" />
          )}
          Refresh
        </Button>
      </div>

      {/* Loading indicator for background fetches */}
      {isFetching && !isLoading && (
        <div className="flex items-center justify-center py-2">
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
          <span className="text-sm text-muted-foreground">Updating...</span>
        </div>
      )}

      {/* Table */}
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company Name</TableHead>
              <TableHead>Sector</TableHead>
              <TableHead>Onboarding Date</TableHead>
              <TableHead className="text-center">Active Projects</TableHead>
              <TableHead className="text-center">Active Employees</TableHead>
              <TableHead className="text-center">Active Streams</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Sales Person</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              // Loading skeleton
              Array.from({ length: ITEMS_PER_PAGE }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <div className="h-4 bg-muted rounded w-32 animate-pulse"></div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="h-4 bg-muted rounded w-24 animate-pulse"></div>
                  </TableCell>
                  <TableCell>
                    <div className="h-4 bg-muted rounded w-24 animate-pulse"></div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="h-4 bg-muted rounded w-8 mx-auto animate-pulse"></div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="h-4 bg-muted rounded w-8 mx-auto animate-pulse"></div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="h-4 bg-muted rounded w-8 mx-auto animate-pulse"></div>
                  </TableCell>
                  <TableCell>
                    <div className="h-6 bg-muted rounded w-16 animate-pulse"></div>
                  </TableCell>
                  <TableCell>
                    <div className="h-4 bg-muted rounded w-20 animate-pulse"></div>
                  </TableCell>
                </TableRow>
              ))
            ) : companies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  <div className="flex flex-col items-center space-y-2">
                    <p className="text-muted-foreground">No companies found</p>
                    {(localSearchTerm || (localStatusFilter && localStatusFilter !== 'all')) && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleClearFilters}
                      >
                        Clear Filters
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              companies.map((company) => (
                <TableRow
                  key={company.id}
                  onClick={() => handleRowClick(company)}
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                >
                  <TableCell className="font-medium">
                    <div>
                      <p className="font-semibold">{company.companyName}</p>
                      <p className="text-sm text-muted-foreground">
                        /{company.slug}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {company.sector}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {company.onboardingDate 
                      ? new Date(company.onboardingDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })
                      : 'Not set'
                    }
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary">
                      {company.activeProjects}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary">
                      {company.activeEmployees}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary">
                      {company.activeStreams}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(company.status)}>
                      {getStatusDisplay(company.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {company.salesPerson ? (
                      <div className="text-sm">
                        <p className="font-medium">
                          {company.salesPerson.firstName} {company.salesPerson.lastName}
                        </p>
                        <p className="text-muted-foreground">
                          {company.salesPerson.email}
                        </p>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm">No sales person</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between py-4">
        <div className="text-sm text-muted-foreground">
          {isLoading ? (
            <span>Loading...</span>
          ) : (
            <>
              Showing {companies.length} of {pagination.totalCount} companies
              {pagination.totalPages > 1 && (
                <span> (Page {pagination.currentPage} of {pagination.totalPages})</span>
              )}
            </>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={goToPreviousPage}
            disabled={!pagination.hasPreviousPage || isLoading || isFetching}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={goToNextPage}
            disabled={!pagination.hasNextPage || isLoading || isFetching}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}