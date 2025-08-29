// "use client"

// import * as React from "react"
// import { useCompany } from "@/app/context/company-context"
// import { Badge } from "@/components/ui/badge"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
// import { EditOrganisationDialog } from "@/components/edit-organisation-dialog"
// import { Separator } from "@/components/ui/separator"
// import { CompanyProjectsTable } from "./company-projects-table"
// import { Company } from "@/hooks/use-company-api" // Use the Company type from your API hook

// const DetailItem = ({ label, value }: { label: string; value?: string | null }) => (
//   <div>
//     <p className="text-sm font-medium text-muted-foreground">{label}</p>
//     <p className="text-base">{value || "N/A"}</p>
//   </div>
// )

// interface OrganisationsDisplayProps {
//   company?: Company
//   userRole?: string | null
//   isAdminView?: boolean
// }

// export function OrganisationsDisplay({ company, userRole, isAdminView = false }: OrganisationsDisplayProps) {
//   const { selectedOrganisation } = useCompany()
//   const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false)

//   // Use the passed company prop if available, otherwise fall back to selectedOrganisation
//   const displayCompany = company 
  
//   const handleSaveChanges = (updatedOrg: Company) => {
//     console.log("Saving changes (simulation):", updatedOrg)
//     // In a real app, you'd update the context here:
//     // updateOrganisation(updatedOrg);
//     setIsEditDialogOpen(false)
//   }

//   // Determine if user can edit based on role and admin view
//   const canEdit = React.useMemo(() => {
//     if (!userRole) return false
    
//     // If it's admin view, admin and owner have full access
//     if (isAdminView && ['ADMIN', 'OWNER'].includes(userRole)) {
//       return true
//     }
    
//     // Regular view - standard role-based access
//     return ['OWNER', 'ADMIN', 'CHANGE_MANAGER'].includes(userRole)
//   }, [userRole, isAdminView])

//   if (!displayCompany) {
//     return (
//       <Card>
//         <CardHeader>
//           <CardTitle>No Organisation Selected</CardTitle>
//           <CardDescription>Please select an organisation from the sidebar to view its details.</CardDescription>
//         </CardHeader>
//       </Card>
//     )
//   }

//   console.log("displayCompany:", displayCompany)
//   console.log("isAdminView:", isAdminView, "canEdit:", canEdit, "userRole:", userRole)

//   return (
//     <div className="space-y-8">
//       <Card>
//         <CardHeader>
//           <div className="flex items-center justify-between">
//             <div>
//               <CardTitle className="text-2xl flex items-center gap-2">
//                 {displayCompany.name}
//                 {isAdminView && (
//                   <Badge variant="outline" className="text-xs">
//                     Admin View
//                   </Badge>
//                 )}
//               </CardTitle>
//               <CardDescription>{displayCompany.sector}</CardDescription>
//             </div>
//             <Badge variant={displayCompany.status === "ACTIVE" ? "default" : "secondary"}>
//               {displayCompany.status === "NON_ACTIVE" ? "Not Active" : displayCompany.status}
//             </Badge>
//           </div>
//         </CardHeader>
//         <CardContent className="space-y-6">
//           <div className="space-y-4">
//             <h4 className="font-semibold">Company Details</h4>
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <DetailItem label="Website" value={displayCompany.website} />
//               <div className="sm:col-span-2">
//                 <DetailItem label="Description" value={displayCompany.description} />
//               </div>
//             </div>
//           </div>
//           <Separator />
          
//           {/* Only show sales person section if salesPerson exists and has the expected structure */}
//           {displayCompany.salesPerson && typeof displayCompany.salesPerson === 'object' && (
//             <>
//               <div className="space-y-4">
//                 <h4 className="font-semibold">Sales Person</h4>
//                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
//                   <DetailItem 
//                     label="First Name" 
//                     value={displayCompany.salesPerson.firstName} 
//                   />
//                   <DetailItem 
//                     label="Last Name" 
//                     value={displayCompany.salesPerson.lastName} 
//                   />
//                   <DetailItem 
//                     label="Email" 
//                     value={displayCompany.salesPerson.email} 
//                   />
//                 </div>
//               </div>
//               <Separator />
//             </>
//           )}

//           {/* Show basic stats */}
//           <div className="space-y-4">
//             <h4 className="font-semibold">Overview</h4>
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
//               <DetailItem 
//                 label="Employees" 
//                 value={displayCompany._count?.users?.toString() || displayCompany.employees?.length?.toString()} 
//               />
//               <DetailItem 
//                 label="Projects" 
//                 value={displayCompany._count?.projects?.toString() || displayCompany.projects?.length?.toString()} 
//               />
//               <DetailItem 
//                 label="Streams" 
//                 value={displayCompany._count?.streams?.toString() || displayCompany.streams?.length?.toString()} 
//               />
//             </div>
//           </div>

//           {displayCompany.onboardedAt && (
//             <>
//               <Separator />
//               <div className="space-y-4">
//                 <DetailItem 
//                   label="Onboarding Date" 
//                   value={new Date(displayCompany.onboardedAt).toLocaleDateString()} 
//                 />
//               </div>
//             </>
//           )}

//           {/* Admin specific information */}
//           {isAdminView && (
//             <>
//               <Separator />
//               <div className="space-y-4">
//                 <h4 className="font-semibold">Administrative Info</h4>
//                 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//                   <DetailItem 
//                     label="Company ID" 
//                     value={displayCompany.id} 
//                   />
//                   <DetailItem 
//                     label="Slug" 
//                     value={displayCompany.slug} 
//                   />
//                   <DetailItem 
//                     label="Industry" 
//                     value={displayCompany.sector} 
//                   />
//                   <DetailItem 
//                     label="Company Size" 
//                     value={displayCompany.companySize} 
//                   />
//                   <DetailItem 
//                     label="Onboarded At" 
//                     value={displayCompany.onboardedAt ? new Date(displayCompany.onboardedAt).toLocaleDateString() : null} 
//                   />
//                 </div>
//               </div>
//             </>
//           )}
//         </CardContent>
        
//         {canEdit && (
//           <CardFooter className="justify-end">
//             <Button variant="outline" onClick={() => setIsEditDialogOpen(true)}>
//               Edit Details
//             </Button>
//           </CardFooter>
//         )}
//       </Card>

//       <div>
//         <h3 className="mb-4 text-xl font-semibold">Projects</h3>
//         <CompanyProjectsTable 
//           organisation={displayCompany} 
//           isAdminView={isAdminView}
//           userRole={userRole}
//         />
//       </div>

//       {isEditDialogOpen && (
//         <EditOrganisationDialog
//           organisation={displayCompany}
//           isOpen={isEditDialogOpen}
//           onOpenChange={setIsEditDialogOpen}
//           onSave={handleSaveChanges}
//           isAdminView={isAdminView}
//         />
//       )}
//     </div>
//   )
// }