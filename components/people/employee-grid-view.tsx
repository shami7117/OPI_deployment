"use client"

import { usePeople } from "@/app/context/people-context"
import { EmployeeCard } from "./employee-card"

export function EmployeeGridView() {
  const { filteredEmployees } = usePeople()

  if (filteredEmployees.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center rounded-md border border-dashed">
        <p className="text-muted-foreground">No employees found.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {filteredEmployees.map((employee) => (
        <EmployeeCard key={employee.id} employee={employee} />
      ))}
    </div>
  )
}
