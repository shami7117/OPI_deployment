"use client"

import { usePathname } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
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
import { StreamsView } from "@/components/streams-view"

export default function StreamsPage() {
  const pathname = usePathname()
  return (
    <main className="flex-1 overflow-y-auto bg-muted/40 p-4 md:p-8">
            <StreamsView slug={pathname.split("/")[1]} />
          </main>
  )
}
