"use client"
import { usePeople } from "@/app/context/people-context"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { getPhaseColor } from "@/lib/phase-colors"
import { cn } from "@/lib/utils"

export function EmployeeListView() {
  const { filteredEmployees } = usePeople()

  if (filteredEmployees.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center rounded-md border border-dashed">
        <p className="text-muted-foreground">No employees found.</p>
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">Avatar</TableHead>
            <TableHead>Person</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Change Phase</TableHead>
            <TableHead>Last Conversation</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredEmployees.map((employee:any) => {
            const phaseStyles = getPhaseColor(employee.changePhase)
            return (
              <TableRow key={employee.id}>
                <TableCell>
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={employee.avatar || "/placeholder.svg"} alt={employee.name} />
                    <AvatarFallback>{employee.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </TableCell>
                <TableCell className="font-medium">{employee.name}</TableCell>
                <TableCell>{employee.role}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-medium border px-3 py-1",
                      phaseStyles.border,
                      phaseStyles.text,
                      phaseStyles.bg,
                      "ring-1",
                      phaseStyles.ring,
                    )}
                  >
                    {employee.changePhase}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(employee.lastConversationDate).toLocaleDateString()}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
