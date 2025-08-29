import type { Employee } from "@/app/data/companies"
import { getPhaseColor } from "@/lib/phase-colors"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"

interface EmployeeCardProps {
  employee: Employee
}

export function EmployeeCard({ employee }: any) {
  const phaseColor = getPhaseColor(employee.changePhase)

  return (
    <Card className={cn("transition-all hover:shadow-md", phaseColor.bg)}>
      <CardContent className="p-6 text-center">
        <Avatar className="mx-auto h-24 w-24 border-2 border-white shadow-lg">
          <AvatarImage src={employee.avatar || "/placeholder.svg"} alt={employee.name} />
          <AvatarFallback>{employee.name.substring(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <h3 className="mt-4 text-lg font-semibold">{employee.name}</h3>
        <p className="text-sm text-muted-foreground">{employee.role}</p>
        <div className="mt-4 flex flex-col items-center justify-center gap-2">
          <span className={cn("rounded-full px-3 py-1 text-xs font-medium", phaseColor.bg, phaseColor.text)}>
            {employee.changePhase}
          </span>
          <p className="text-xs text-muted-foreground">
            Last conversation: {new Date(employee.lastConversationDate).toLocaleDateString()}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
