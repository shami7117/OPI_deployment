"use client"

import * as React from "react"
import { useCompany } from "./company-context"
import type { Project, Stream, Employee } from "@/app/data/companies"

type ViewMode = "grid" | "list"

interface PeopleContextType {
  projects: Project[]
  selectedProject: Project | null
  setSelectedProject: (project: Project | null) => void
  streams: Stream[]
  selectedStream: Stream | null
  setSelectedStream: (stream: Stream | null) => void
  filteredEmployees: Employee[]
  view: ViewMode
  setView: (view: ViewMode) => void
}

const PeopleContext = React.createContext<PeopleContextType | undefined>(undefined)

export function PeopleProvider({ children }: { children: React.ReactNode }) {
  const { selectedOrganisation } = useCompany()
  const [projects, setProjects] = React.useState<Project[]>([])
  const [selectedProject, setSelectedProject] = React.useState<Project | null>(null)
  const [streams, setStreams] = React.useState<Stream[]>([])
  const [selectedStream, setSelectedStream] = React.useState<Stream | null>(null)
  const [filteredEmployees, setFilteredEmployees] = React.useState<Employee[]>([])
  const [view, setView] = React.useState<ViewMode>("grid")

  React.useEffect(() => {
    if (selectedOrganisation) {
      const activeProjects = selectedOrganisation.projects.filter((p) => p.status === "active")
      setProjects(activeProjects)
      setSelectedProject(null)
      setSelectedStream(null)
    }
  }, [selectedOrganisation])

  React.useEffect(() => {
    if (selectedProject) {
      const activeStreams = selectedOrganisation?.streams.filter(
        (s) => s.projectId === selectedProject.id && s.status === "active",
      )
      setStreams(activeStreams || [])
    } else {
      setStreams([])
    }
    setSelectedStream(null)
  }, [selectedProject, selectedOrganisation?.streams])

  React.useEffect(() => {
    if (!selectedOrganisation) {
      setFilteredEmployees([])
      return
    }

    let employeesToShow: Employee[] = []

    if (selectedStream) {
      // Stream is selected: show employees in that stream
      const employeeIdsInStream = new Set(selectedStream.employeeIds)
      employeesToShow = selectedOrganisation.employees.filter((emp) => employeeIdsInStream.has(emp.id))
    } else if (selectedProject) {
      // Project is selected: show all employees from all streams in that project
      const streamsInProject = selectedOrganisation.streams.filter((s) => s.projectId === selectedProject.id)
      const employeeIdsInProject = new Set(streamsInProject.flatMap((s) => s.employeeIds))
      employeesToShow = selectedOrganisation.employees.filter((emp) => employeeIdsInProject.has(emp.id))
    } else {
      // Default: show all active employees in the organisation
      employeesToShow = selectedOrganisation.employees.filter((emp) => emp.status === "active")
    }

    setFilteredEmployees(employeesToShow)
  }, [selectedOrganisation, selectedProject, selectedStream])

  const value = {
    projects,
    selectedProject,
    setSelectedProject,
    streams,
    selectedStream,
    setSelectedStream,
    filteredEmployees,
    view,
    setView,
  }

  return <PeopleContext.Provider value={value}>{children}</PeopleContext.Provider>
}

export function usePeople() {
  const context = React.useContext(PeopleContext)
  if (context === undefined) {
    throw new Error("usePeople must be used within a PeopleProvider")
  }
  return context
}
