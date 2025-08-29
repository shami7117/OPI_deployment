// "use client"

// import * as React from "react"
// import { Card, CardContent } from "@/components/ui/card"
// import { Label } from "@/components/ui/label"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
// import { useCompany } from "@/app/context/company-context"
// import { InsightsContext } from "@/app/insights/page"

// export function InsightsFilterControls() {
//   const { selectedOrganisation } = useCompany()
//   const { selectedProjectId, setSelectedProjectId, selectedStreamId, setSelectedStreamId } =
//     React.useContext(InsightsContext)

//   const projects = selectedOrganisation?.projects.filter((p) => p.status === "active") || []
//   const streams = React.useMemo(() => {
//     if (!selectedOrganisation || !selectedProjectId) return []
//     return selectedOrganisation.streams.filter((s) => s.projectId === selectedProjectId && s.status === "active")
//   }, [selectedOrganisation, selectedProjectId])

//   return (
//     <Card>
//       <CardContent className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
//         <div className="space-y-2">
//           <Label htmlFor="project-select">Active Project</Label>
//           <Select value={selectedProjectId || ""} onValueChange={setSelectedProjectId}>
//             <SelectTrigger id="project-select">
//               <SelectValue placeholder="Select a project" />
//             </SelectTrigger>
//             <SelectContent>
//               {projects.map((project) => (
//                 <SelectItem key={project.id} value={project.id}>
//                   {project.name}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//         </div>
//         <div className="space-y-2">
//           <Label htmlFor="stream-select">Active Stream</Label>
//           <Select
//             value={selectedStreamId || ""}
//             onValueChange={setSelectedStreamId}
//             disabled={!selectedProjectId || streams.length === 0}
//           >
//             <SelectTrigger id="stream-select">
//               <SelectValue placeholder={streams.length > 0 ? "Select a stream" : "No active streams"} />
//             </SelectTrigger>
//             <SelectContent>
//               {streams.map((stream) => (
//                 <SelectItem key={stream.id} value={stream.id}>
//                   {stream.name}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//         </div>
//       </CardContent>
//     </Card>
//   )
// }
