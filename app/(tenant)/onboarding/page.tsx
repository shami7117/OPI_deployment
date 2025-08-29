"use client"

import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import { AppSidebar } from "@/components/app-sidebar"
import { OnboardingForm } from "@/components/onboarding-form"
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

import '../[company]/global.css'

export default function OnboardingPage() {
  const pathname = usePathname()
  const { data: session } = useSession()
  console.log("SESSION IN ONBOARDING",session)
  // Get user and company info from session (similar to tenant layout)
  const user = session?.user as any;
  const companysession = (session as any)?.company;
  
  
  // Determine company slug (prefer session, fallback to 'onboarding')
  const companySlug = companysession?.slug || 'onboarding';
  const companyName = companysession?.name || 'Organisation Setup';
  

  // Check if it's read-only mode
  const readOnly = companysession?.status === "PAUSED" || user?.status === "PAUSED";
  
  return (
    <CompanyProvider>
      <SidebarProvider>
        <div className="flex min-h-screen w-full">
          <AppSidebar 
            currentPath={pathname} 
          />
          <SidebarInset className="flex-1 flex flex-col">
            <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 border-b">
              <div className="flex items-center gap-2 px-4">
                <SidebarTrigger className="-ml-1" />
                <Separator orientation="vertical" className="mr-2 h-4" />
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem className="hidden md:block">
                      <BreadcrumbLink href="/onboarding">
                        {companyName}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:block" />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Onboarding</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
              <div className="ml-auto flex items-center gap-2 px-4">
                {readOnly && (
                  <span className="text-sm rounded bg-yellow-100 px-2 py-1 border">
                    Read-only: company or your account is paused
                  </span>
                )}
              </div>
            </header>
            <main className="flex-1 overflow-y-auto bg-muted/40 p-4 md:p-8">
              <OnboardingForm />
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </CompanyProvider>
  )
}