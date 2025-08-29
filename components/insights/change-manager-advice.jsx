"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  InfoIcon,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  AlertCircle,
  Lightbulb,
  BookOpen,
  Target,
  Award,
  MessageSquare,
  Send,
  History,
  Clock,
  Calendar,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

// Sample advice history data
const adviceHistoryData = [
  {
    id: 1,
    title: "Initial Change Management Plan",
    summary: "First assessment of team distribution across phases with initial recommendations.",
    date: "May 10, 2024",
    content: {
      mainAlert: {
        title: "Fase met meest personen: Awareness",
        description:
          "Interventies op de fase Awareness, aangezien hier het grootste deel van de populatie zich bevindt. Overweeg gerichte communicatie, begeleiding die specifiek inspeelt op deze fase van verandering.",
      },
      phaseDistribution: {
        awareness: 5,
        desire: 2,
        action: 1,
        perseverance: 1,
        transformation: 1,
      },
      phaseAdvice: {
        awareness: {
          summary: "Focus on extensive communication and education as most team members are in this initial phase.",
          actions: [
            "• Conduct frequent town halls to explain the need for change",
            "• Create detailed FAQ documents addressing common concerns",
            "• Share compelling data showing why change is necessary",
            "• Establish clear communication channels for questions",
            "• Develop a strong vision statement for the future state",
          ],
        },
        desire: {
          summary: "Build motivation with the few team members who are beginning to see the need for change.",
          actions: [
            "• Schedule one-on-one meetings to discuss personal benefits",
            "• Address early concerns before they become resistance",
            "• Involve these members in initial planning discussions",
            "• Create small incentives for early adopters",
            "• Collect and share positive feedback about the change",
          ],
        },
        action: {
          summary: "Provide focused support for the single team member who is ready to implement changes.",
          actions: [
            "• Offer specialized training on new processes",
            "• Ensure priority access to necessary resources",
            "• Create a safe space for experimentation",
            "• Provide direct coaching and mentoring",
            "• Remove any barriers to implementation",
          ],
        },
        perseverance: {
          summary: "Support the one team member who is consistently applying new behaviors.",
          actions: [
            "• Recognize and celebrate early successes",
            "• Schedule regular check-ins to provide support",
            "• Address any setbacks immediately",
            "• Connect with peers for additional support",
            "• Document progress and share with the team",
          ],
        },
        transformation: {
          summary: "Leverage the single team member who has fully embraced the change.",
          actions: [
            "• Celebrate this early success story",
            "• Document lessons learned from their experience",
            "• Begin integrating changes into systems",
            "• Use this member as a change ambassador",
            "• Prepare for expanding the change to others",
          ],
        },
      },
    },
  },
  {
    id: 2,
    title: "Mid-Month Progress Update",
    summary: "Updated recommendations based on team progress through phases.",
    date: "May 20, 2024",
    content: {
      mainAlert: {
        title: "Fase met meest personen: Desire",
        description:
          "Interventies op de fase Desire, aangezien hier het grootste deel van de populatie zich bevindt. Focus op het versterken van motivatie en het adresseren van zorgen.",
      },
      phaseDistribution: {
        awareness: 3,
        desire: 4,
        action: 2,
        perseverance: 1,
        transformation: 0,
      },
      phaseAdvice: {
        awareness: {
          summary: "Continue communication efforts with the remaining team members in this phase.",
          actions: [
            "• Provide more targeted information about the change",
            "• Address specific concerns that are holding them back",
            "• Connect them with peers who have moved to later phases",
            "• Reinforce the urgency of the change",
            "• Offer additional resources to help understanding",
          ],
        },
        desire: {
          summary: "Focus on building motivation as most team members are now in this critical phase.",
          actions: [
            "• Develop personalized benefit statements for each member",
            "• Hold workshops to address common concerns",
            "• Increase involvement in decision-making processes",
            "• Enhance incentives for adoption",
            "• Share early success stories from the Action phase",
          ],
        },
        action: {
          summary: "Support the growing number of team members who are implementing changes.",
          actions: [
            "• Expand training programs to accommodate more participants",
            "• Create peer learning groups for shared experiences",
            "• Develop additional resources and tools",
            "• Establish regular coaching sessions",
            "• Identify and remove common implementation barriers",
          ],
        },
        perseverance: {
          summary: "Continue supporting the team member who is consistently applying new behaviors.",
          actions: [
            "• Enhance recognition programs for sustained effort",
            "• Provide advanced support and feedback",
            "• Develop strategies for overcoming plateaus",
            "• Create opportunities to share experiences",
            "• Implement more detailed progress tracking",
          ],
        },
        transformation: {
          summary: "No team members have reached this phase yet. Prepare for future transitions.",
          actions: [
            "• Develop criteria for identifying transformation",
            "• Create recognition plans for first achievements",
            "• Prepare systems for documenting best practices",
            "• Design a change ambassador program",
            "• Plan for sustaining momentum",
          ],
        },
      },
    },
  },
  {
    id: 3,
    title: "Current Recommendations",
    summary: "Latest assessment with balanced distribution across phases.",
    date: "June 1, 2024",
    content: {
      mainAlert: {
        title: "Fase met meest personen: Desire",
        description:
          "Interventies op de fase Desire, aangezien hier het grootste deel van de populatie zich bevindt. Overweeg gerichte communicatie, begeleiding die specifiek inspeelt op deze fase van verandering.",
      },
      phaseDistribution: {
        awareness: 3,
        desire: 2,
        action: 3,
        perseverance: 2,
        transformation: 2,
      },
      phaseAdvice: {
        awareness: {
          summary:
            "Focus on communication and education about the need for change. Team members need to understand why change is necessary.",
          actions: [
            "• Increase communication about the need for change",
            "• Share data and evidence that supports the change initiative",
            "• Create opportunities for team members to ask questions",
            "• Address concerns about the current situation",
            "• Establish a clear vision of the future state",
          ],
        },
        desire: {
          summary:
            "Build motivation by connecting change to personal benefits. Address individual concerns and resistance.",
          actions: [
            "• Focus on personal benefits of the change",
            "• Address resistance and concerns individually",
            "• Involve team members in decision-making processes",
            "• Create incentives for adopting the change",
            "• Share success stories from early adopters",
          ],
        },
        action: {
          summary: "Provide training, resources, and safe spaces for practice. Remove barriers to implementation.",
          actions: [
            "• Provide comprehensive training on new processes",
            "• Ensure access to necessary resources and tools",
            "• Create safe spaces for practice and experimentation",
            "• Offer coaching and mentoring opportunities",
            "• Remove barriers to implementation",
          ],
        },
        perseverance: {
          summary:
            "Reinforce positive behaviors through recognition. Provide ongoing support and address setbacks quickly.",
          actions: [
            "• Reinforce positive behaviors through recognition",
            "• Provide ongoing support and feedback",
            "• Address setbacks quickly and constructively",
            "• Create communities of practice for peer support",
            "• Measure and communicate progress regularly",
          ],
        },
        transformation: {
          summary:
            "Celebrate successes and leverage these team members as change ambassadors. Document lessons learned and best practices.",
          actions: [
            "• Celebrate successes and recognize achievements",
            "• Document lessons learned and best practices",
            "• Integrate changes into organizational systems",
            "• Leverage these team members as change ambassadors",
            "• Prepare for future changes and continuous improvement",
          ],
        },
      },
    },
  },
]

export default function ChangeManagerAdvice() {
  const [isOpen, setIsOpen] = useState(false)
  const [openPhases, setOpenPhases] = useState({
    awareness: false,
    desire: false,
    action: false,
    perseverance: false,
    transformation: false,
  })
  const [chatOpen, setChatOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm your change management assistant. How can I help you with implementing the advice for your team?",
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [currentAdvice, setCurrentAdvice] = useState(adviceHistoryData[2]) // Start with the most recent advice

  const togglePhase = (phase) => {
    setOpenPhases((prev) => ({
      ...prev,
      [phase]: !prev[phase],
    }))
  }

  const handleSendMessage = () => {
    if (!inputValue.trim()) return

    // Add user message
    const newMessages = [
      ...messages,
      {
        role: "user",
        content: inputValue,
      },
    ]
    setMessages(newMessages)
    setInputValue("")

    // Simulate AI response after a short delay
    setTimeout(() => {
      let responseContent = ""

      // Simple pattern matching for demo purposes
      const lowerCaseInput = inputValue.toLowerCase()
      if (lowerCaseInput.includes("awareness") || lowerCaseInput.includes("communication")) {
        responseContent =
          "For team members in the Awareness phase, focus on clear communication about why the change is necessary. Consider holding town halls or creating FAQ documents to address common concerns. Would you like me to suggest some specific communication templates?"
      } else if (lowerCaseInput.includes("desire") || lowerCaseInput.includes("motivation")) {
        responseContent =
          "To build desire for change, try connecting the change to personal benefits for each team member. One-on-one meetings can be effective here. Would you like some talking points for these conversations?"
      } else if (lowerCaseInput.includes("action") || lowerCaseInput.includes("training")) {
        responseContent =
          "For the Action phase, ensure your team has proper training and resources. Consider creating a skills assessment to identify gaps, then develop targeted training programs. Would you like a sample skills assessment template?"
      } else if (lowerCaseInput.includes("perseverance") || lowerCaseInput.includes("support")) {
        responseContent =
          "To support Perseverance, create a recognition program for those consistently applying new behaviors. Regular check-ins and a peer support system can also help maintain momentum. Would you like some examples of effective recognition programs?"
      } else if (lowerCaseInput.includes("transformation") || lowerCaseInput.includes("sustain")) {
        responseContent =
          "For team members in the Transformation phase, leverage them as change champions. They can mentor others and help document best practices. Would you like a framework for developing a change champion program?"
      } else if (lowerCaseInput.includes("resistance") || lowerCaseInput.includes("difficult")) {
        responseContent =
          "When dealing with resistance, remember it's a natural reaction. Try to understand the root cause - is it fear of the unknown, concern about competence, or something else? Once you identify the cause, you can address it directly. Would you like specific strategies for different types of resistance?"
      } else if (lowerCaseInput.includes("history") || lowerCaseInput.includes("previous")) {
        responseContent =
          "I see you're interested in historical advice. You can access previous recommendations from the history sidebar. This will help you track progress and see how your team has evolved through the change process. Would you like me to explain how to interpret these historical trends?"
      } else {
        responseContent =
          "That's an interesting point about change management. Based on your team's current distribution across phases, I'd recommend focusing on creating a cohesive vision that resonates with all team members, while providing targeted support for each phase. Would you like more specific advice on any particular phase?"
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: responseContent,
        },
      ])
    }, 1000)
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const loadAdvice = (advice) => {
    setCurrentAdvice(advice)
    // Reset all phase open states when loading new advice
    setOpenPhases({
      awareness: false,
      desire: false,
      action: false,
      perseverance: false,
      transformation: false,
    })
    setSidebarOpen(false)
  }

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" }
    return new Date(dateString).toLocaleDateString(undefined, options)
  }

  return (
    <Card className="mb-6 border shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle>Advice for Change Manager</CardTitle>
            <Button variant="ghost" size="icon" className="rounded-full h-8 w-8" onClick={() => setChatOpen(true)}>
              <MessageSquare className="h-5 w-5 text-primary" />
              <span className="sr-only">Open chat assistant</span>
            </Button>
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full h-8 w-8">
                  <History className="h-5 w-5 text-primary" />
                  <span className="sr-only">View advice history</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[350px] sm:w-[450px] p-0">
                <SheetHeader className="p-4 border-b">
                  <SheetTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Change Manager Advice History
                  </SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-5rem)]">
                  <div className="p-4 space-y-4">
                    {adviceHistoryData.map((advice) => (
                      <Card
                        key={advice.id}
                        className={`cursor-pointer hover:bg-muted/50 transition-colors ${
                          currentAdvice.id === advice.id ? "border-primary" : ""
                        }`}
                        onClick={() => loadAdvice(advice)}
                      >
                        <CardHeader className="p-4 pb-2">
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-base">{advice.title}</CardTitle>
                            {currentAdvice.id === advice.id && (
                              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                                Current
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center text-xs text-muted-foreground mt-1">
                            <Calendar className="h-3 w-3 mr-1" />
                            {advice.date}
                          </div>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                          <p className="text-sm text-muted-foreground">{advice.summary}</p>
                          <div className="flex flex-wrap gap-2 mt-3">
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                              Awareness: {advice.content.phaseDistribution.awareness}
                            </Badge>
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                              Desire: {advice.content.phaseDistribution.desire}
                            </Badge>
                            <Badge variant="outline" className="bg-cyan-50 text-cyan-700 border-cyan-300">
                              Action: {advice.content.phaseDistribution.action}
                            </Badge>
                            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300">
                              Perseverance: {advice.content.phaseDistribution.perseverance}
                            </Badge>
                            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                              Transformation: {advice.content.phaseDistribution.transformation}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </SheetContent>
            </Sheet>
          </div>
          <div className="text-xs text-muted-foreground flex items-center">
            <Calendar className="h-3 w-3 mr-1" />
            Last updated: {currentAdvice.date}
          </div>
        </div>
        {!isOpen && (
          <p className="text-sm text-muted-foreground mt-1">
            Team members are distributed across all five phases of change, with the highest concentration in the
            Awareness and Action phases. Targeted interventions are recommended for each group.{" "}
            <Collapsible open={isOpen} onOpenChange={setIsOpen} className="inline">
              <CollapsibleTrigger className="text-sm font-medium text-primary hover:underline">
                Show advice
              </CollapsibleTrigger>
            </Collapsible>
          </p>
        )}
      </CardHeader>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleContent>
          <div className="flex justify-end pb-2 px-6">
            <CollapsibleTrigger className="text-sm font-medium text-primary hover:underline flex items-center">
              Hide advice <ChevronUp className="ml-1 h-4 w-4" />
            </CollapsibleTrigger>
          </div>
          <CardContent>
            <div className="space-y-4">
              <Alert>
                <InfoIcon className="h-4 w-4" />
                <AlertTitle className="font-medium">{currentAdvice.content.mainAlert.title}</AlertTitle>
                <AlertDescription className="mt-2">{currentAdvice.content.mainAlert.description}</AlertDescription>
              </Alert>

              {/* Awareness Phase Advice */}
              <div className="border rounded-md">
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50"
                  onClick={() => togglePhase("awareness")}
                >
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-blue-600" />
                    <h3 className="font-medium">Awareness Phase</h3>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                      {currentAdvice.content.phaseDistribution.awareness} team members
                    </Badge>
                  </div>
                  {openPhases.awareness ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>

                {!openPhases.awareness && (
                  <div className="px-4 pb-4">
                    <p className="text-sm text-muted-foreground pl-7">
                      {currentAdvice.content.phaseAdvice.awareness.summary}{" "}
                      <button
                        className="text-sm font-medium text-primary hover:underline"
                        onClick={() => togglePhase("awareness")}
                      >
                        Show advice
                      </button>
                    </p>
                  </div>
                )}

                {openPhases.awareness && (
                  <div className="px-4 pb-4 pt-0">
                    <div className="pl-7 border-l-2 border-blue-200">
                      <h4 className="font-medium text-sm mb-2">Recommended Actions:</h4>
                      <ul className="space-y-2 text-sm">
                        {currentAdvice.content.phaseAdvice.awareness.actions.map((action, index) => (
                          <li key={index}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* Desire Phase Advice */}
              <div className="border rounded-md">
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50"
                  onClick={() => togglePhase("desire")}
                >
                  <div className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-green-600" />
                    <h3 className="font-medium">Desire Phase</h3>
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                      {currentAdvice.content.phaseDistribution.desire} team members
                    </Badge>
                  </div>
                  {openPhases.desire ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>

                {!openPhases.desire && (
                  <div className="px-4 pb-4">
                    <p className="text-sm text-muted-foreground pl-7">
                      {currentAdvice.content.phaseAdvice.desire.summary}{" "}
                      <button
                        className="text-sm font-medium text-primary hover:underline"
                        onClick={() => togglePhase("desire")}
                      >
                        Show advice
                      </button>
                    </p>
                  </div>
                )}

                {openPhases.desire && (
                  <div className="px-4 pb-4 pt-0">
                    <div className="pl-7 border-l-2 border-green-200">
                      <h4 className="font-medium text-sm mb-2">Recommended Actions:</h4>
                      <ul className="space-y-2 text-sm">
                        {currentAdvice.content.phaseAdvice.desire.actions.map((action, index) => (
                          <li key={index}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Phase Advice */}
              <div className="border rounded-md">
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50"
                  onClick={() => togglePhase("action")}
                >
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-cyan-600" />
                    <h3 className="font-medium">Action Phase</h3>
                    <Badge variant="outline" className="bg-cyan-50 text-cyan-700 border-cyan-300">
                      {currentAdvice.content.phaseDistribution.action} team members
                    </Badge>
                  </div>
                  {openPhases.action ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>

                {!openPhases.action && (
                  <div className="px-4 pb-4">
                    <p className="text-sm text-muted-foreground pl-7">
                      {currentAdvice.content.phaseAdvice.action.summary}{" "}
                      <button
                        className="text-sm font-medium text-primary hover:underline"
                        onClick={() => togglePhase("action")}
                      >
                        Show advice
                      </button>
                    </p>
                  </div>
                )}

                {openPhases.action && (
                  <div className="px-4 pb-4 pt-0">
                    <div className="pl-7 border-l-2 border-cyan-200">
                      <h4 className="font-medium text-sm mb-2">Recommended Actions:</h4>
                      <ul className="space-y-2 text-sm">
                        {currentAdvice.content.phaseAdvice.action.actions.map((action, index) => (
                          <li key={index}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* Perseverance Phase Advice */}
              <div className="border rounded-md">
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50"
                  onClick={() => togglePhase("perseverance")}
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-purple-600" />
                    <h3 className="font-medium">Perseverance Phase</h3>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300">
                      {currentAdvice.content.phaseDistribution.perseverance} team members
                    </Badge>
                  </div>
                  {openPhases.perseverance ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>

                {!openPhases.perseverance && (
                  <div className="px-4 pb-4">
                    <p className="text-sm text-muted-foreground pl-7">
                      {currentAdvice.content.phaseAdvice.perseverance.summary}{" "}
                      <button
                        className="text-sm font-medium text-primary hover:underline"
                        onClick={() => togglePhase("perseverance")}
                      >
                        Show advice
                      </button>
                    </p>
                  </div>
                )}

                {openPhases.perseverance && (
                  <div className="px-4 pb-4 pt-0">
                    <div className="pl-7 border-l-2 border-purple-200">
                      <h4 className="font-medium text-sm mb-2">Recommended Actions:</h4>
                      <ul className="space-y-2 text-sm">
                        {currentAdvice.content.phaseAdvice.perseverance.actions.map((action, index) => (
                          <li key={index}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* Transformation Phase Advice */}
              <div className="border rounded-md">
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50"
                  onClick={() => togglePhase("transformation")}
                >
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-amber-600" />
                    <h3 className="font-medium">Transformation Phase</h3>
                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                      {currentAdvice.content.phaseDistribution.transformation} team members
                    </Badge>
                  </div>
                  {openPhases.transformation ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>

                {!openPhases.transformation && (
                  <div className="px-4 pb-4">
                    <p className="text-sm text-muted-foreground pl-7">
                      {currentAdvice.content.phaseAdvice.transformation.summary}{" "}
                      <button
                        className="text-sm font-medium text-primary hover:underline"
                        onClick={() => togglePhase("transformation")}
                      >
                        Show advice
                      </button>
                    </p>
                  </div>
                )}

                {openPhases.transformation && (
                  <div className="px-4 pb-4 pt-0">
                    <div className="pl-7 border-l-2 border-amber-200">
                      <h4 className="font-medium text-sm mb-2">Recommended Actions:</h4>
                      <ul className="space-y-2 text-sm">
                        {currentAdvice.content.phaseAdvice.transformation.actions.map((action, index) => (
                          <li key={index}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>

      {/* Chat Dialog */}
      <Dialog open={chatOpen} onOpenChange={setChatOpen}>
        <DialogContent className="sm:max-w-[500px] h-[600px] flex flex-col p-0 gap-0">
          <DialogHeader className="px-4 py-2 border-b">
            <DialogTitle>Change Management Assistant</DialogTitle>
          </DialogHeader>

          <ScrollArea className="flex-1 p-4">
            <div className="flex flex-col gap-6">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} items-start gap-3`}
                >
                  {message.role === "assistant" && (
                    <Avatar className="h-8 w-8 mt-1">
                      <AvatarImage src="/placeholder.svg" />
                      <AvatarFallback className="bg-primary text-primary-foreground">AI</AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`rounded-lg px-4 py-2 max-w-[80%] ${
                      message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                  </div>
                  {message.role === "user" && (
                    <Avatar className="h-8 w-8 mt-1">
                      <AvatarImage src="/placeholder.svg" />
                      <AvatarFallback className="bg-secondary text-secondary-foreground">You</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>

          <DialogFooter className="flex-shrink-0 p-4 border-t">
            <div className="flex w-full items-center gap-2">
              <Input
                placeholder="Ask about change management advice..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1"
              />
              <Button size="icon" onClick={handleSendMessage} disabled={!inputValue.trim()}>
                <Send className="h-4 w-4" />
                <span className="sr-only">Send message</span>
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
