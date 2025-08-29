"use client"

import { usePathname } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { ProjectView } from "@/components/project-view"
import { CompanyProvider } from "@/app/context/company-context"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"

export default function ProjectPage() {
  const pathname = usePathname()
  return (
    <main className="flex-1 overflow-y-auto bg-muted/40 p-4 md:p-8">
            <ProjectView />
          </main>
  )
}
