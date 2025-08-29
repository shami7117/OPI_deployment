"use client"

import * as React from "react"
import { companiesData, type Company, type Project, type Employee, type Stream } from "@/app/data/companies"

export type { Company }

interface CompanyContextType {
  organisations: Company[]
  selectedOrganisation: Company | null
  setSelectedOrganisation: (org: Company | null) => void
  clearSelectedOrganisation: () => void   // ✅ added
  selectedProjectId: string | null
  setSelectedProjectId: (id: string | null) => void
  selectedStreamId: string | null
  setSelectedStreamId: (id: string | null) => void
  addProject: (companyId: string, project: Omit<Project, "id">) => void
  addEmployee: (companyId: string, employee: Omit<Employee, "id" | "avatar" | "status">) => Employee
  addStream: (companyId: string, stream: Omit<Stream, "id">) => void
  addEmployeeToStream: (companyId: string, streamId: string, employeeId: string) => void
  updateEmployeeStatus: (companyId: string, employeeId: string, status: Employee["status"]) => void
  removeEmployeeFromStream: (companyId: string, streamId: string, employeeId: string) => void
}

const CompanyContext = React.createContext<CompanyContextType | undefined>(undefined)

export function CompanyProvider({ children }: { children: React.ReactNode }) {
  const [organisations, setOrganisations] = React.useState<Company[]>(companiesData)
  const [selectedOrganisation, setSelectedOrganisationState] = React.useState<Company | null>(organisations[0] || null)
  const [selectedProjectId, setSelectedProjectId] = React.useState<string | null>(null)
  const [selectedStreamId, setSelectedStreamId] = React.useState<string | null>(null)

  // --- setters ---
  const setSelectedOrganisation = (org: Company | null) => {
    setSelectedOrganisationState(org)
    if (org) {
      setOrganisations((prevOrgs) => prevOrgs.map((o) => (o.id === org.id ? org : o)))
    }
  }

  const clearSelectedOrganisation = React.useCallback(() => {
    setSelectedOrganisationState(null)
    setSelectedProjectId(null)   // optional: reset
    setSelectedStreamId(null)    // optional: reset
  }, [])

  // --- state updater ---
  const updateOrganisationState = (companyId: string, updateFn: (org: Company) => Company) => {
    setOrganisations((prevOrgs) =>
      prevOrgs.map((org) => {
        if (org.id === companyId) {
          const updatedOrg = updateFn(org)
          if (selectedOrganisation?.id === companyId) {
            setSelectedOrganisationState(updatedOrg)
          }
          return updatedOrg
        }
        return org
      })
    )
  }

  // --- actions ---
  const addProject = (companyId: string, projectData: Omit<Project, "id">) => {
    const newProject: Project = {
      ...projectData,
      id: `proj-${Date.now()}`,
    }
    updateOrganisationState(companyId, (org) => ({
      ...org,
      projects: [...org.projects, newProject],
    }))
  }

  const addEmployee = (companyId: string, employeeData: Omit<Employee, "id" | "avatar" | "status">) => {
    const newEmployee: Employee = {
      ...employeeData,
      id: `emp-${Date.now()}`,
      avatar: "",
      status: "active",
    }
    updateOrganisationState(companyId, (org) => ({
      ...org,
      employees: [...org.employees, newEmployee],
    }))
    return newEmployee
  }

  const addStream = (companyId: string, streamData: Omit<Stream, "id">) => {
    const newStream: Stream = {
      ...streamData,
      id: `stream-${Date.now()}`,
    }
    updateOrganisationState(companyId, (org) => ({
      ...org,
      streams: [...org.streams, newStream],
    }))
  }

  const addEmployeeToStream = (companyId: string, streamId: string, employeeId: string) => {
    updateOrganisationState(companyId, (org) => ({
      ...org,
      streams: org.streams.map((stream) =>
        stream.id === streamId && !stream.employeeIds.includes(employeeId)
          ? { ...stream, employeeIds: [...stream.employeeIds, employeeId] }
          : stream
      ),
    }))
  }

  const updateEmployeeStatus = (companyId: string, employeeId: string, status: Employee["status"]) => {
    updateOrganisationState(companyId, (org) => ({
      ...org,
      employees: org.employees.map((emp) => (emp.id === employeeId ? { ...emp, status } : emp)),
    }))
  }

  const removeEmployeeFromStream = (companyId: string, streamId: string, employeeId: string) => {
    updateOrganisationState(companyId, (org) => ({
      ...org,
      streams: org.streams.map((stream) =>
        stream.id === streamId
          ? { ...stream, employeeIds: stream.employeeIds.filter((id) => id !== employeeId) }
          : stream
      ),
    }))
  }

  // --- context value ---
  const value = {
    organisations,
    selectedOrganisation,
    setSelectedOrganisation,
    clearSelectedOrganisation,
    selectedProjectId,
    setSelectedProjectId,
    selectedStreamId,
    setSelectedStreamId,
    addProject,
    addEmployee,
    addStream,
    addEmployeeToStream,
    updateEmployeeStatus,
    removeEmployeeFromStream,
  }

  return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>
}


export function useCompany() {
  const context = React.useContext(CompanyContext)
  if (context === undefined) {
    throw new Error("useCompany must be used within a CompanyProvider")
  }
  return context
}
