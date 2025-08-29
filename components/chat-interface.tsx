// "use client"

// import { type FormEvent, type ChangeEvent, useState, useRef, useEffect } from "react"
// import { Bot, Send, User, Info } from "lucide-react"
// import type { Message } from "ai"

// import { cn } from "@/lib/utils"
// import { Avatar, AvatarFallback } from "@/components/ui/avatar"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Input } from "@/components/ui/input"

// interface ChatInterfaceProps {
//   projectId: string | null
//   streamId: string | null
// }

// export function ChatInterface({ projectId, streamId }: ChatInterfaceProps) {
//   const [messages, setMessages] = useState<Message[]>([])
//   const [input, setInput] = useState("")
//   const [isLoading, setIsLoading] = useState(false)
//   const messagesEndRef = useRef<HTMLDivElement>(null)

//   const isChatDisabled = !projectId || !streamId

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
//   }

//   useEffect(() => {
//     scrollToBottom()
//   }, [messages])

//   const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
//     setInput(e.target.value)
//   }

//   const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
//     e.preventDefault()
//     if (!input.trim() || isLoading || isChatDisabled) return

//     const userMessage: Message = {
//       id: Date.now().toString(),
//       role: "user",
//       content: input,
//     }
//     const newMessages = [...messages, userMessage]
//     setMessages(newMessages)
//     setInput("")
//     setIsLoading(true)

//     try {
//       const response = await fetch("/api/chat", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ messages: newMessages, projectId, streamId }),
//       })

//       if (!response.body) {
//         throw new Error("The response body is empty.")
//       }

//       const reader = response.body.getReader()
//       const decoder = new TextDecoder()
//       let assistantResponse = ""
//       const assistantMessageId = Date.now().toString()

//       setMessages((prev) => [...prev, { id: assistantMessageId, role: "assistant", content: "" }])

//       while (true) {
//         const { value, done } = await reader.read()
//         if (done) break
//         const chunk = decoder.decode(value, { stream: true })
//         assistantResponse += chunk
//         setMessages((prev) =>
//           prev.map((msg) => (msg.id === assistantMessageId ? { ...msg, content: assistantResponse } : msg)),
//         )
//       }
//     } catch (error) {
//       console.error("Error during chat:", error)
//       const errorAssistantMessage: Message = {
//         id: Date.now().toString(),
//         role: "assistant",
//         content: "Sorry, something went wrong. Please try again.",
//       }
//       setMessages((prev) => [...prev, errorAssistantMessage])
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   return (
//     <Card className="flex h-full flex-col">
//       <CardHeader>
//         <CardTitle className="flex items-center gap-2">
//           <Bot />
//           <span>Omega Assistant</span>
//         </CardTitle>
//       </CardHeader>
//       <CardContent className="flex flex-1 flex-col gap-4 overflow-hidden">
//         <div className="flex-1 space-y-6 overflow-y-auto pr-4">
//           {isChatDisabled ? (
//             <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
//               <Info className="h-8 w-8" />
//               <p className="font-medium">Select a Project and Stream</p>
//               <p className="text-sm">Please choose a project and stream above to start a conversation.</p>
//             </div>
//           ) : messages.length === 0 ? (
//             <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-muted-foreground">
//               <Bot className="h-8 w-8" />
//               <p className="font-medium">Welcome to Omega Assistant</p>
//               <p className="text-sm">
//                 You can ask me anything. Your conversation will be linked to the selected project and stream.
//               </p>
//             </div>
//           ) : (
//             messages.map((message) => (
//               <div
//                 key={message.id}
//                 className={cn("flex items-start gap-3", message.role === "user" ? "justify-end" : "justify-start")}
//               >
//                 {message.role === "assistant" && (
//                   <Avatar className="h-8 w-8">
//                     <AvatarFallback>
//                       <Bot className="h-5 w-5" />
//                     </AvatarFallback>
//                   </Avatar>
//                 )}
//                 <div
//                   className={cn(
//                     "max-w-xs whitespace-pre-wrap rounded-lg p-3 text-sm md:max-w-md",
//                     message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
//                   )}
//                 >
//                   {message.content}
//                   {isLoading && message.role === "assistant" && message.content === "" && (
//                     <span className="animate-pulse">...</span>
//                   )}
//                 </div>
//                 {message.role === "user" && (
//                   <Avatar className="h-8 w-8">
//                     <AvatarFallback>
//                       <User className="h-5 w-5" />
//                     </AvatarFallback>
//                   </Avatar>
//                 )}
//               </div>
//             ))
//           )}
//           <div ref={messagesEndRef} />
//         </div>
//         <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t pt-4">
//           <Input
//             value={input}
//             onChange={handleInputChange}
//             placeholder={isChatDisabled ? "Please select a project and stream first" : "Ask Omega anything..."}
//             className="flex-1"
//             disabled={isLoading || isChatDisabled}
//           />
//           <Button type="submit" size="icon" disabled={!input || isLoading || isChatDisabled}>
//             <Send className="h-4 w-4" />
//             <span className="sr-only">Send</span>
//           </Button>
//         </form>
//       </CardContent>
//     </Card>
//   )
// }
