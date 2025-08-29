"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Lightbulb, Target, Shield, BarChart, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import { phaseColors, type ChangePhase } from "@/lib/theme"

interface ConversationAnalysisProps {
  projectId: string | null
  streamId: string | null
}

// Mock data for demonstration
const mockAnalysis: {
  phase: ChangePhase
  resiliency: number
  summary: string
  recommendations: string[]
} = {
  phase: "Awareness",
  resiliency: 35,
  summary:
    "The user is beginning to understand the need for change but expresses significant hesitation and attachment to the current process. Key concerns revolve around perceived workload increase and lack of immediate benefits.",
  recommendations: [
    "Acknowledge and validate their concerns about workload.",
    "Provide clear, concise examples of long-term benefits.",
    "Suggest a small, manageable first step to reduce initial friction.",
    "Connect them with a peer who has successfully navigated this phase.",
  ],
}

export function ConversationAnalysis({ projectId, streamId }: ConversationAnalysisProps) {
  const [analysis, setAnalysis] = React.useState(mockAnalysis)

  // TODO: In a real application, you would fetch this data based on projectId and streamId
  // or receive it via a WebSocket as the conversation progresses.
  React.useEffect(() => {
    if (projectId && streamId) {
      // For now, we just use the mock data.
      setAnalysis(mockAnalysis)
    }
  }, [projectId, streamId])

  if (!projectId || !streamId) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart className="h-5 w-5" />
            <span>Conversation Analysis</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-[400px] flex-col items-center justify-center gap-2 text-center text-muted-foreground">
            <Info className="h-8 w-8" />
            <p className="font-medium">Analysis Unavailable</p>
            <p className="text-sm">Select a project and stream to view AI-powered analysis.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const colors = phaseColors[analysis.phase]

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart className="h-5 w-5" />
            <span>Conversation Analysis</span>
          </div>
          <Badge className={cn("border", colors.bg, colors.text, colors.border)}>{analysis.phase}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <h3 className="flex items-center gap-2 font-semibold">
            <Shield className="h-5 w-5 text-muted-foreground" />
            <span>Resiliency Level</span>
          </h3>
          <div className="flex items-center gap-4">
            <Progress value={analysis.resiliency} className="w-full" />
            <span className={cn("font-bold", colors.text)}>{analysis.resiliency}%</span>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="flex items-center gap-2 font-semibold">
            <Lightbulb className="h-5 w-5 text-muted-foreground" />
            <span>Summary</span>
          </h3>
          <p className="text-sm text-muted-foreground">{analysis.summary}</p>
        </div>

        <div className="space-y-2">
          <h3 className="flex items-center gap-2 font-semibold">
            <Target className="h-5 w-5 text-muted-foreground" />
            <span>Recommendations</span>
          </h3>
          <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            {analysis.recommendations.map((rec, index) => (
              <li key={index}>{rec}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
