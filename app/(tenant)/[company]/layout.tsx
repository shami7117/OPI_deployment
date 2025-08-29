// app/(tenant)/[company]/layout.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { headers } from "next/headers";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { CompanyProvider } from "@/app/context/company-context"
import "./global.css"

// Helper function to get page name from pathname
function getPageName(pathname: string) {
  const segments = pathname.split('/').filter(Boolean);
  const lastSegment = segments[segments.length - 1];
  
  // Convert segment to readable name
  switch (lastSegment?.toLowerCase()) {
    case 'omega':
      return 'AI Assistant - Omega';
    case 'portfolio':
      return 'Portfolio';
    case 'people':
      return 'People';
    case 'insights':
      return 'Insights';
    case 'projects':
      return 'Projects';
    case 'streams':
      return 'Streams';
    default:
      return 'Organisation Dashboard';
  }
}

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ company: string }>;
}) {
  const { company: companySlug } = await params;
  console.log("Tenant Layout - Company params:", companySlug);
  
  // Get pathname from headers (set by middleware)
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || `/${companySlug}`;
  
  // Get session for user info
  const session = await getServerSession(authOptions);
  const user = session?.user as any;
  const companysession = (session as any)?.company;
  
  const userRole = headersList.get('x-user-role') as 'ADMIN' | 'OWNER' | 'USER' | null;
  const tokenCompanySlug = headersList.get('x-token-company-slug');
  
  // Determine company info (prefer session, fallback to URL slug)
  const companyName = companysession?.slug === companySlug
    ? companysession.name
    : companySlug; // Fallback to slug as display name
  
  // Check if it's read-only mode
  const readOnly = companysession?.status === "PAUSED" || user?.status === "PAUSED";
  
  // Show cross-company access indicator for super users
  const isCrossCompanyAccess = userRole === 'ADMIN' || userRole === 'OWNER'
    ? tokenCompanySlug !== companySlug
    : false;
  
  // Convert role to lowercase for sidebar compatibility
  const sidebarRole = userRole?.toLowerCase() as 'ADMIN' | 'OWNER' | 'MANAGER' || 'MANAGER';
  
  // Get current page name
  const currentPageName = getPageName(pathname);
  
  return (
    <CompanyProvider>
      <SidebarProvider>
        <div className="flex min-h-screen w-full">
          <AppSidebar 
            currentPath={pathname} 
            // companySlug={companySlug} 
          />
          <SidebarInset className="flex-1 flex flex-col">
            <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 border-b">
              <div className="flex items-center gap-2 px-4">
                <SidebarTrigger className="-ml-1" />
                <Separator orientation="vertical" className="mr-2 h-4" />
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem className="hidden md:block">
                      <BreadcrumbLink href={`/${companySlug}`}>
                        {companyName}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:block" />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{currentPageName}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
              <div className="ml-auto flex items-center gap-2 px-4">
                {isCrossCompanyAccess && (
                  <span className="text-xs rounded bg-blue-100 px-2 py-1 border text-blue-700">
                    Cross-company access
                  </span>
                )}
                {readOnly && (
                  <span className="text-sm rounded bg-yellow-100 px-2 py-1 border">
                    Read-only: company or your account is paused
                  </span>
                )}
              </div>
            </header>
            <main className="flex-1 overflow-y-auto bg-muted/40 p-4 md:p-8">
              {children}
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </CompanyProvider>
  );
}