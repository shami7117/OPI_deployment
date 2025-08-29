"use client"

import { useState } from "react"
import { ArrowDown, ArrowUp, ChevronDown } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

// Sample projects data
const projects = [
  {
    id: "abc",
    name: "ABC Digital Transformation",
    phases: [
      {
        phase: "A",
        name: "Awareness",
        count: 12,
        previousCount: 8,
        change: 50, // 50% increase
        trend: "up",
      },
      {
        phase: "D",
        name: "Desire",
        count: 18,
        previousCount: 22,
        change: -18.18, // 18.18% decrease
        trend: "down",
      },
      {
        phase: "A",
        name: "Action",
        count: 24,
        previousCount: 16,
        change: 50, // 50% increase
        trend: "up",
        isAction: true,
      },
      {
        phase: "P",
        name: "Perseverance",
        count: 15,
        previousCount: 14,
        change: 7.14, // 7.14% increase
        trend: "up",
      },
      {
        phase: "T",
        name: "Transformation",
        count: 9,
        previousCount: 12,
        change: -25, // 25% decrease
        trend: "down",
      },
    ],
  },
  {
    id: "xyz",
    name: "XYZ Cloud Migration",
    phases: [
      {
        phase: "A",
        name: "Awareness",
        count: 8,
        previousCount: 5,
        change: 60, // 60% increase
        trend: "up",
      },
      {
        phase: "D",
        name: "Desire",
        count: 14,
        previousCount: 10,
        change: 40, // 40% increase
        trend: "up",
      },
      {
        phase: "A",
        name: "Action",
        count: 19,
        previousCount: 22,
        change: -13.64, // 13.64% decrease
        trend: "down",
        isAction: true,
      },
      {
        phase: "P",
        name: "Perseverance",
        count: 11,
        previousCount: 8,
        change: 37.5, // 37.5% increase
        trend: "up",
      },
      {
        phase: "T",
        name: "Transformation",
        count: 6,
        previousCount: 4,
        change: 50, // 50% increase
        trend: "up",
      },
    ],
  },
  {
    id: "def",
    name: "DEF System Upgrade",
    phases: [
      {
        phase: "A",
        name: "Awareness",
        count: 15,
        previousCount: 18,
        change: -16.67, // 16.67% decrease
        trend: "down",
      },
      {
        phase: "D",
        name: "Desire",
        count: 22,
        previousCount: 16,
        change: 37.5, // 37.5% increase
        trend: "up",
      },
      {
        phase: "A",
        name: "Action",
        count: 17,
        previousCount: 12,
        change: 41.67, // 41.67% increase
        trend: "up",
        isAction: true,
      },
      {
        phase: "P",
        name: "Perseverance",
        count: 9,
        previousCount: 14,
        change: -35.71, // 35.71% decrease
        trend: "down",
      },
      {
        phase: "T",
        name: "Transformation",
        count: 5,
        previousCount: 3,
        change: 66.67, // 66.67% increase
        trend: "up",
      },
    ],
  },
]

// Function to get color based on trend
const getTrendColor = (trend) => {
  return trend === "up" ? "text-green-600" : "text-red-600"
}

// Function to get background color based on trend
const getTrendBgColor = (trend) => {
  return trend === "up" ? "bg-green-50" : "bg-red-50"
}

export default function PhaseScoreCards() {
  const [selectedProject, setSelectedProject] = useState(projects[0])

  // Handle project selection
  const handleSelectProject = (project) => {
    setSelectedProject(project)
  }

  return (
    <div className="mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
        <h2 className="text-xl font-semibold">{selectedProject.name}</h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="mt-2 sm:mt-0">
              Select Project <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {projects.map((project) => (
              <DropdownMenuItem key={project.id} onClick={() => handleSelectProject(project)}>
                {project.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {selectedProject.phases.map((metric) => (
          <Card key={metric.name} className="border shadow-sm">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{metric.name}</p>
                  <h3 className="text-2xl font-bold mt-1">{metric.count}</h3>
                </div>
                <div
                  className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ml-2.5 mt-7 ${getTrendBgColor(
                    metric.trend,
                  )} ${getTrendColor(metric.trend)}`}
                >
                  {metric.trend === "up" ? (
                    <ArrowUp className="h-3 w-3 mr-1" />
                  ) : (
                    <ArrowDown className="h-3 w-3 mr-1" />
                  )}
                  {Math.abs(metric.change).toFixed(1)}%
                </div>
              </div>
              <p className="text-sm mt-2 font-medium">Team Members</p>
              <p className="text-xs text-muted-foreground mt-1">
                {metric.trend === "up" ? "Increased" : "Decreased"} from {metric.previousCount} persons 3 months ago
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
