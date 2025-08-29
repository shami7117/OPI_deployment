export type Employee = {
  id: string
  name: string
  email: string
  role: "change-manager" | "employee"
  avatar: string
  status: "active" | "inactive"
}

export type Project = {
  id: string
  name: string
  description: string
  changeManagerId: string
  employees: number
  startDate: string
  endDate: string
  status: "active" | "paused" | "inactive"
  promptId?: string
}

export type Stream = {
  id: string
  projectId: string
  name: string
  description: string
  startDate: string
  endDate: string
  changeManagerId: string
  status: "active" | "paused" | "inactive"
  notificationSettings: {
    frequency: "daily" | "weekly" | "bi-weekly" | "monthly" | "two-month" | "three-month"
    startDate: string
    endDate: string
  }
  employeeIds: string[]
}

export type Company = {
  id: string
  companyName: string
  sector: string
  description: string
  website: string
  status: "active" | "inactive" | "onboarding"
  salesPerson: {
    firstName: string
    lastName: string
    email: string
  }
  onboardingDate: string
  activeProjects: number
  activeEmployees: number
  activeStreams: number,
  
  projects: Project[]
  employees: Employee[]
  streams: Stream[]
}

export const companiesData: Company[] = [
  {
    id: "comp-1",
    companyName: "Innovatech Solutions",
    sector: "Technology",
    description: "Leading provider of cloud-based software solutions for enterprise clients.",
    website: "https://innovatech.com",
    status: "active",
    salesPerson: { firstName: "Alice", lastName: "Johnson", email: "alice.j@example.com" },
    onboardingDate: "2023-01-15",
    activeProjects: 6,
    activeEmployees: 52,
    activeStreams: 12,
    employees: [
      {
        id: "emp-1-1",
        name: "David Lee",
        email: "david.lee@innovatech.com",
        role: "change-manager",
        avatar: "/avatars/01.png",
        status: "active",
      },
      {
        id: "emp-1-2",
        name: "Sophia Chen",
        email: "sophia.chen@innovatech.com",
        role: "change-manager",
        avatar: "/avatars/02.png",
        status: "active",
      },
      {
        id: "emp-1-3",
        name: "Mark Williams",
        email: "mark.w@innovatech.com",
        role: "employee",
        avatar: "/avatars/03.png",
        status: "active",
      },
      {
        id: "emp-1-4",
        name: "Laura Brown",
        email: "laura.b@innovatech.com",
        role: "employee",
        avatar: "/avatars/04.png",
        status: "inactive",
      },
    ],
    projects: [
      {
        id: "proj-1-1",
        name: "Cloud Migration Initiative",
        description:
          "Migrate all on-premise servers to a cloud-native infrastructure to improve scalability and reduce costs.",
        changeManagerId: "emp-1-1",
        employees: 15,
        startDate: "2023-02-01",
        endDate: "2024-01-31",
        status: "active",
        promptId: "prompt-1-1",
      },
      {
        id: "proj-1-2",
        name: "AI-Powered Analytics Platform",
        description:
          "Develop a new analytics platform using AI/ML to provide customers with deeper insights into their data.",
        changeManagerId: "emp-1-2",
        employees: 25,
        startDate: "2023-06-15",
        endDate: "2024-06-14",
        status: "active",
        promptId: "prompt-1-2",
      },
      {
        id: "proj-1-3",
        name: "Mobile App Relaunch",
        description: "Complete redesign and relaunch of the flagship mobile application for iOS and Android.",
        changeManagerId: "emp-1-1",
        employees: 12,
        startDate: "2023-09-01",
        endDate: "2024-03-01",
        status: "paused",
      },
      {
        id: "proj-1-4",
        name: "Internal CRM Overhaul",
        description: "Replacement of the legacy internal CRM system with a modern, scalable solution.",
        changeManagerId: "emp-1-2",
        employees: 18,
        startDate: "2022-11-01",
        endDate: "2023-10-31",
        status: "inactive",
      },
      {
        id: "proj-1-5",
        name: "Data Warehouse Implementation",
        description:
          "Build a centralized data warehouse to consolidate data from various sources for better reporting.",
        changeManagerId: "emp-1-1",
        employees: 20,
        startDate: "2024-01-15",
        endDate: "2024-12-15",
        status: "active",
      },
      {
        id: "proj-1-6",
        name: "Cybersecurity Audit 2024",
        description: "Annual cybersecurity audit and implementation of new security protocols.",
        changeManagerId: "emp-1-2",
        employees: 8,
        startDate: "2024-02-01",
        endDate: "2024-05-01",
        status: "active",
      },
    ],
    streams: [
      {
        id: "stream-1-1",
        projectId: "proj-1-2",
        name: "Q4 Marketing Campaign",
        description: "Stream for all activities related to the Q4 marketing push for the new Analytics Platform.",
        startDate: "2024-10-01",
        endDate: "2024-12-31",
        changeManagerId: "emp-1-1",
        status: "active",
        notificationSettings: {
          frequency: "weekly",
          startDate: "2024-10-01",
          endDate: "2024-12-31",
        },
        employeeIds: ["emp-1-1", "emp-1-3", "emp-1-4"],
      },
      {
        id: "stream-1-2",
        projectId: "proj-1-1",
        name: "Onboarding Cohort Fall 2024",
        description: "Stream to manage the onboarding process for all new hires in the Fall 2024 cohort.",
        startDate: "2024-09-01",
        endDate: "2024-11-30",
        changeManagerId: "emp-1-2",
        status: "paused",
        notificationSettings: {
          frequency: "bi-weekly",
          startDate: "2024-09-01",
          endDate: "2024-11-30",
        },
        employeeIds: ["emp-1-2", "emp-1-3"],
      },
    ],
  },
  {
    id: "comp-2",
    companyName: "HealthWell Partners",
    sector: "Healthcare",
    description: "A network of private clinics and medical research facilities.",
    website: "https://healthwell.com",
    status: "active",
    salesPerson: { firstName: "Bob", lastName: "Williams", email: "bob.w@example.com" },
    onboardingDate: "2023-02-20",
    activeProjects: 1,
    activeEmployees: 120,
    activeStreams: 8,
    employees: [
      {
        id: "emp-2-1",
        name: "Michael Brown",
        email: "mbrown@healthwell.com",
        role: "change-manager",
        avatar: "",
        status: "active",
      },
    ],
    projects: [
      {
        id: "proj-2-1",
        name: "Patient Portal Upgrade",
        description: "Upgrade the existing patient portal with new features and a modern user interface.",
        changeManagerId: "emp-2-1",
        employees: 40,
        startDate: "2023-09-01",
        endDate: "2024-03-01",
        status: "paused",
      },
    ],
    streams: [],
  },
  {
    id: "comp-3",
    companyName: "Capital Trust Bank",
    sector: "Finance",
    description: "A regional bank offering personal and business financial services.",
    website: "https://capitaltrust.com",
    status: "inactive",
    salesPerson: { firstName: "Charlie", lastName: "Brown", email: "charlie.b@example.com" },
    onboardingDate: "2023-03-10",
    activeProjects: 0,
    activeEmployees: 350,
    activeStreams: 0,
    projects: [],
    employees: [],
    streams: [],
  },
  {
    id: "comp-4",
    companyName: "QuantumLeap AI",
    sector: "Technology",
    description: "Pioneering advancements in artificial intelligence and machine learning.",
    website: "https://quantumleap.ai",
    status: "active",
    salesPerson: { firstName: "Diana", lastName: "Miller", email: "diana.m@example.com" },
    onboardingDate: "2023-04-05",
    activeProjects: 6,
    activeEmployees: 80,
    activeStreams: 25,
    employees: [
      {
        id: "emp-4-1",
        name: "Ethan Hunt",
        email: "ehunt@quantumleap.ai",
        role: "change-manager",
        avatar: "",
        status: "active",
      },
      {
        id: "emp-4-2",
        name: "Fiona Glenanne",
        email: "fglenanne@quantumleap.ai",
        role: "change-manager",
        avatar: "",
        status: "active",
      },
    ],
    projects: [
      {
        id: "proj-4-1",
        name: "NLP Model Development",
        description: "Develop a state-of-the-art Natural Language Processing model for sentiment analysis.",
        changeManagerId: "emp-4-1",
        employees: 30,
        startDate: "2023-05-01",
        endDate: "2024-04-30",
        status: "active",
      },
      {
        id: "proj-4-2",
        name: "Computer Vision R&D",
        description: "Research and development of new algorithms for object detection in real-time video streams.",
        changeManagerId: "emp-4-2",
        employees: 20,
        startDate: "2023-07-01",
        endDate: "2024-06-30",
        status: "active",
      },
      {
        id: "proj-4-3",
        name: "Predictive Analytics Engine",
        description: "Build a predictive analytics engine for financial market forecasting.",
        changeManagerId: "emp-4-1",
        employees: 30,
        startDate: "2022-10-01",
        endDate: "2023-09-30",
        status: "inactive",
      },
      {
        id: "proj-4-4",
        name: "Robotics Process Automation",
        description: "Implement RPA solutions to automate back-office processes and improve efficiency.",
        changeManagerId: "emp-4-2",
        employees: 18,
        startDate: "2023-08-15",
        endDate: "2024-08-14",
        status: "active",
      },
      {
        id: "proj-4-5",
        name: "Customer Churn Prediction Model",
        description: "Create a machine learning model to predict customer churn and identify at-risk accounts.",
        changeManagerId: "emp-4-1",
        employees: 12,
        startDate: "2023-11-01",
        endDate: "2024-05-01",
        status: "paused",
      },
      {
        id: "proj-4-6",
        name: "Internal Knowledge Base AI",
        description: "An AI-powered search and recommendation system for the internal knowledge base.",
        changeManagerId: "emp-4-2",
        employees: 22,
        startDate: "2024-01-10",
        endDate: "2024-12-31",
        status: "active",
      },
    ],
    streams: [],
  },
  {
    id: "comp-5",
    companyName: "EcoPlanet Solutions",
    sector: "Retail",
    description: "Sustainable and eco-friendly products for a better planet.",
    website: "https://ecoplanet.com",
    status: "onboarding",
    salesPerson: { firstName: "Eve", lastName: "Davis", email: "eve.d@example.com" },
    onboardingDate: "2023-05-22",
    activeProjects: 2,
    activeEmployees: 30,
    activeStreams: 1,
    projects: [],
    employees: [],
    streams: [],
  },
  {
    id: "comp-6",
    companyName: "Stellar Constructions",
    sector: "Manufacturing",
    description: "Building the future with innovative construction technologies.",
    website: "https://stellar.build",
    status: "active",
    salesPerson: { firstName: "Frank", lastName: "White", email: "frank.w@example.com" },
    onboardingDate: "2023-06-18",
    activeProjects: 15,
    activeEmployees: 600,
    activeStreams: 30,
    projects: [],
    employees: [],
    streams: [],
  },
  {
    id: "comp-7",
    companyName: "NextGen Edu",
    sector: "Education",
    description: "Online learning platforms for the next generation.",
    website: "https://nextgenedu.com",
    status: "active",
    salesPerson: { firstName: "Grace", lastName: "Hall", email: "grace.h@example.com" },
    onboardingDate: "2023-07-30",
    activeProjects: 4,
    activeEmployees: 75,
    activeStreams: 10,
    projects: [],
    employees: [],
    streams: [],
  },
  {
    id: "comp-8",
    companyName: "Gourmet Foods Inc.",
    sector: "Retail",
    description: "Premium and artisanal food products from around the world.",
    website: "https://gourmetfoods.com",
    status: "inactive",
    salesPerson: { firstName: "Heidi", lastName: "Green", email: "heidi.g@example.com" },
    onboardingDate: "2023-08-11",
    activeProjects: 1,
    activeEmployees: 25,
    activeStreams: 0,
    projects: [],
    employees: [],
    streams: [],
  },
  {
    id: "comp-9",
    companyName: "AutoDrive Systems",
    sector: "Technology",
    description: "Developing autonomous driving systems for a safer tomorrow.",
    website: "https://autodrive.com",
    status: "onboarding",
    salesPerson: { firstName: "Ivan", lastName: "King", email: "ivan.k@example.com" },
    onboardingDate: "2023-09-01",
    activeProjects: 7,
    activeEmployees: 150,
    activeStreams: 3,
    projects: [],
    employees: [],
    streams: [],
  },
  {
    id: "comp-10",
    companyName: "CyberSecure Co.",
    sector: "Technology",
    description: "Comprehensive cybersecurity solutions for businesses of all sizes.",
    website: "https://cybersecure.co",
    status: "active",
    salesPerson: { firstName: "Judy", lastName: "Scott", email: "judy.s@example.com" },
    onboardingDate: "2023-10-25",
    activeProjects: 9,
    activeEmployees: 200,
    activeStreams: 18,
    projects: [],
    employees: [],
    streams: [],
  },
]
