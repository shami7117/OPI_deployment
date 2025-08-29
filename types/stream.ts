// types/stream.ts
export interface User {
  id: string
  name?: string
  firstName?: string
  lastName?: string
  email: string
  role: 'EMPLOYEE' | 'MANAGER' | 'ADMIN' | 'OWNER'
  jobTitle?: string
  image?: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
}

export interface StreamMember {
  userId: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  user: User
  assignedAt: string
}

export interface Stream {
  id: string
  name: string
  description?: string
  startDate?: string
  endDate?: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  projectId: string
  managerId: string
  emailFrequency: 'DAILY' | 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS'
  emailStartDate?: string
  emailEndDate?: string
  createdAt: string
  updatedAt: string
  members?: StreamMember[]
  project?: {
    id: string
    name: string
    status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  }
  manager?: {
    id: string
    firstName?: string
    lastName?: string
    name?: string
    email: string
    role: 'EMPLOYEE' | 'MANAGER' | 'ADMIN' | 'OWNER'
  }
  _count?: {
    members: number
  }
}

export interface Project {
  id: string
  name: string
  description?: string
  startDate?: string
  endDate?: string
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  budget?: number
  createdAt: string
  updatedAt: string
}

export interface Company {
  id: string
  slug: string
  name: string
  sector: string
  description?: string
  website?: string
  companySize: 'STARTUP' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'ENTERPRISE'
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  projects?: Project[]
  streams?: Stream[]
  employees?: User[]
  createdAt: string
  updatedAt: string
}

// API Response types
export interface ApiResponse<T = any> {
  success?: boolean
  data?: T
  message?: string
  error?: string
}

export interface StreamResponse extends ApiResponse {
  stream: Stream
}

export interface StreamsResponse extends ApiResponse {
  streams: Stream[]
}

export interface MemberResponse extends ApiResponse {
  member: StreamMember
}

// Request body types
export interface UpdateStreamRequest {
  name?: string
  description?: string
  startDate?: string
  endDate?: string
  status?: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  managerId?: string
  emailFrequency?: 'DAILY' | 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS'
  emailStartDate?: string
  emailEndDate?: string
}

export interface CreateStreamRequest {
  projectId: string
  name: string
  description?: string
  startDate: string
  endDate: string
  status?: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
  managerId: string
  emailFrequency: 'DAILY' | 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY' | 'EVERY_2_MONTHS' | 'EVERY_3_MONTHS'
  emailStartDate?: string
  emailEndDate?: string
}

export interface UpdateMemberStatusRequest {
  status: 'ACTIVE' | 'PAUSED' | 'NON_ACTIVE'
}

export interface AddMemberRequest {
  employeeId: string
}