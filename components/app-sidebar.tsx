"use client"

import type * as React from "react"
import {
  Bot,
  Briefcase,
  Building,
  Folder,
  LayoutDashboard,
  Moon,
  Rocket,
  Sun,
  Tags,
  Terminal,
  TrendingUp,
  Users,
  Workflow,
  Laptop,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useSession } from "next-auth/react"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Providers } from "@/app/providers"
import type { Session } from "next-auth"
import { AppSidebarSkeleton } from "./sidebar-skelton-laoder"
import type { LucideIcon } from "lucide-react"

interface NavGroup {
  label: string;
  items: Array<{
    title: string;
    url: string;
    icon: LucideIcon;
    roles?: Array<'ADMIN' | 'OWNER' | 'MANAGER'>;
  }>;
  roles?: Array<'ADMIN' | 'OWNER' | 'MANAGER'>;
}

export function AppSidebar({ 
  currentPath, 
  ...props 
}: React.ComponentProps<typeof Sidebar> & { 
  currentPath: string;
}) {
  const { setTheme, theme } = useTheme()
  const { data: session, status } = useSession()
  let userRole = session?.user?.role || "EMPLOYEE";
  console.log("User Role in Sidebar:", userRole);
  console.log("PathName:", currentPath);
  console.log("Company Slug:", session);
  const companySlug = session?.company?.slug;

  // Show skeleton while loading
  if (status === "loading") {
    return <AppSidebarSkeleton />
  }
  
  // Return null if no session (don't show skeleton)
  if (!session?.user) {
    return null
  }

  const user = session.user as Session["user"] & { role: "admin" | "OWNER" | "MANAGER" }

  // Define navigation with role-based access and proper company URLs
  const allNavGroups: NavGroup[] = [
    {
      label: "Company Portfolio",
      items: [
        { title: "Portfolio", url: `/${companySlug}/portfolio`, icon: Briefcase },
        { title: "People", url: `/${companySlug}/people`, icon: Users },
        { title: "Insights", url: `/${companySlug}/insights`, icon: TrendingUp },
      ],
    },
    {
      label: "AI Assistant",
      items: [
        { title: "Omega", url: `/${companySlug}/omega`, icon: Bot },
      ],
    },
    {
      label: "Projects & Streams",
      items: [
        { title: "Projects", url: `/${companySlug}/projects`, icon: Folder },
        { title: "Streams", url: `/${companySlug}/streams`, icon: Workflow },
        { title: "Organisation", url: `/${companySlug}`, icon: Building },
      ],
    },
    {
      label: "Configurations",
      items: [
        { 
          title: "Organisations", 
          url: `/${companySlug}`, 
          icon: Building,
          roles: ['ADMIN', 'OWNER'] // Only admins and owners
        },
        { title: "My Profile & Tags", url: `/${companySlug}/profile`, icon: Tags },
      ],
    },
    {
      label: "Admin",
      roles: ['ADMIN', 'OWNER'], // Entire group restricted to admins and owners
      items: [
        { title: "Onboarding", url: `/onboarding`, icon: Rocket },
        { title: "Prompt Management", url: `/prompt`, icon: Terminal },
        { 
          title: "Admin Dashboard", 
          url: `/${companySlug}/admin/dashboard`, 
          icon: LayoutDashboard,
          roles: ['ADMIN', 'OWNER']
        },
      ],
    },
  ];

  // Filter navigation based on user role
  const filterNavItems = (groups: NavGroup[]) => {
    return groups
      .filter(group => {
        // If group has role restrictions, check if user has access
        if (group.roles && !group.roles.includes(userRole)) {
          return false;
        }
        return true;
      })
      .map(group => ({
        ...group,
        items: group.items.filter(item => {
          // If item has role restrictions, check if user has access
          if (item.roles && !item.roles.includes(userRole)) {
            return false;
          }
          return true;
        })
      }))
      .filter(group => group.items.length > 0); // Remove empty groups
  };

  const filteredNavGroups = filterNavItems(allNavGroups);

  const data = {
    user: {
      name: session?.user?.name || "Guest",
      email: session?.user?.email || "guest@example.com",
      avatar: session?.user?.image || "/avatars/default.jpg",
      role: userRole,
    },
    navGroups: filteredNavGroups,
  };

  return (
     <Providers>
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher userRole={userRole} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain groups={data.navGroups} currentPath={currentPath} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton>
                  {theme === "light" ? <Sun /> : <Moon />}
                  <span>Toggle Theme</span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="start">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  <Sun className="mr-2 h-4 w-4" />
                  <span>Light</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  <Moon className="mr-2 h-4 w-4" />
                  <span>Dark</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  <Laptop className="mr-2 h-4 w-4" />
                  <span>System</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
    </Providers>
  )
}