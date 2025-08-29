"use client"

import { LayoutGrid, List } from "lucide-react"
import { usePeople } from "@/app/context/people-context"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export function PeopleHeader() {
  const { projects, selectedProject, setSelectedProject, streams, selectedStream, setSelectedStream, view, setView } =
    usePeople()

  const handleProjectChange = (projectId) => {
    const project = projects.find((p) => p.id === projectId) || null
    setSelectedProject(project)
  }

  const handleStreamChange = (streamId) => {
    const stream = streams.find((s) => s.id === streamId) || null
    setSelectedStream(stream)
  }

  return (
    <div className="flex items-center justify-between">
      <h2 className="text-3xl font-bold tracking-tight">People</h2>
      <div className="flex items-center space-x-2">
        <Select onValueChange={handleProjectChange} value={selectedProject?.id ?? ""}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select a project" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select onValueChange={handleStreamChange} value={selectedStream?.id ?? ""} disabled={!selectedProject}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select a stream" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Streams</SelectItem>
            {streams.map((stream) => (
              <SelectItem key={stream.id} value={stream.id}>
                {stream.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ToggleGroup type="single" value={view} onValueChange={(value:any) => setView(value)} defaultValue="grid">
          <ToggleGroupItem value="grid" aria-label="Grid view">
            <LayoutGrid className="h-4 w-4" />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List view">
            <List className="h-4 w-4" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  )
}
