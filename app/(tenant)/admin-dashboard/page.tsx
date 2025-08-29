"use client"

import { usePathname } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { AdminDashboardTable } from "@/components/admin-dashboard-table"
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
import { useSession } from "next-auth/react"

export default function AdminDashboardPage() {
  const pathname = usePathname()
   const { data: session } = useSession()
  console.log("SESSION IN ONBOARDING",session)
  // Get user and company info from session (similar to tenant layout)
  const user = session?.user as any;
  const companysession = (session as any)?.company;
  
  
  // Determine company slug (prefer session, fallback to 'onboarding')
  const companySlug = companysession?.slug || 'onboarding';
  const companyName = companysession?.name || 'Organisation Setup';
  return (
    <CompanyProvider>
      <SidebarProvider>
        <AppSidebar currentPath={pathname}  />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="#">Admin</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Admin Dashboard</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>
          <main className="flex flex-1 flex-col p-4 md:p-8">
            <AdminDashboardTable />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </CompanyProvider>
  )
}
