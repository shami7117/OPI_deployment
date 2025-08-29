"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { PromptTable } from "@/components/prompt-table"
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
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import '../[company]/global.css'



export default function PromptPage() {
  const pathname = usePathname()
  const { data: session } = useSession()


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
                    <BreadcrumbPage>Prompt</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>
          <main className="flex flex-1 flex-col p-4">
            <PromptTable />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </CompanyProvider>
  )
}
