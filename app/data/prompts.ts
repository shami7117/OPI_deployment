export type Prompt = {
  id: string
  name: string
  description: string
  status: "active" | "inactive"
  category: string
  subCategory: string
  language: string
  owner: string
}

export const promptsData: Prompt[] = [
  {
    id: "prompt-1-1",
    name: "Onboarding Welcome",
    description: "A warm welcome prompt for new employees joining a project.",
    status: "active",
    category: "Onboarding",
    subCategory: "Welcome",
    language: "English",
    owner: "HR Department",
  },
  {
    id: "prompt-1-2",
    name: "Project Kick-off",
    description: "Prompt to kick-off a new project, outlining goals and expectations.",
    status: "active",
    category: "Project Management",
    subCategory: "Kick-off",
    language: "English",
    owner: "Project Office",
  },
  {
    id: "prompt-1-3",
    name: "Weekly Check-in",
    description: "A prompt for weekly team check-ins to track progress and blockers.",
    status: "active",
    category: "Team Collaboration",
    subCategory: "Check-in",
    language: "English",
    owner: "Team Leads",
  },
  {
    id: "prompt-1-4",
    name: "Performance Review",
    description: "Prompt for conducting quarterly performance reviews.",
    status: "inactive",
    category: "Performance",
    subCategory: "Review",
    language: "English",
    owner: "HR Department",
  },
]
