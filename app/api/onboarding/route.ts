// app/api/onboarding/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

const prisma = new PrismaClient()

// Validation schema
const onboardingSchema = z.object({
  // Company fields
  companyName: z.string().min(1, "Company name is required"),
  sector: z.string().min(1, "Sector is required"),
  description: z.string().min(1, "Description is required"),
  website: z.string().url("Please enter a valid URL"),
  companySize: z.enum(["STARTUP", "SMALL", "MEDIUM", "LARGE", "ENTERPRISE"]),
  status: z.enum(["ACTIVE", "PAUSED", "NON_ACTIVE"]).default("ACTIVE"),
  
  // Sales person
  salesPerson: z.object({
    firstName: z.string().min(1, "Sales person first name is required"),
    lastName: z.string().min(1, "Sales person last name is required"),
    email: z.string().email("Please enter a valid email"),
    phoneNumber: z.string().optional(),
  }),
  
  // Project
  project: z.object({
    name: z.string().min(1, "Project name is required"),
    description: z.string().min(1, "Project description is required"),
    startDate: z.string().transform((str) => new Date(str)),
    endDate: z.string().transform((str) => new Date(str)),
    status: z.enum(["ACTIVE", "PAUSED", "NON_ACTIVE"]).default("ACTIVE"),
    priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
    budget: z.number().positive().optional(),
  }),
  
  // Change manager
  changeManager: z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Please enter a valid email"),
    role: z.enum(["EMPLOYEE", "MANAGER", "ADMIN", "OWNER"]).default("MANAGER"),
    jobTitle: z.string().optional(),
    department: z.string().optional(),
    phoneNumber: z.string().optional(),
  }),
})

// Helper function to generate slug
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate the request body
    const validationResult = onboardingSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validationResult.error.message
        },
        { status: 400 }
      )
    }

    const data = validationResult.data

    // Check if company name or email already exists
    const existingCompany = await prisma.company.findFirst({
      where: {
        OR: [
          { name: data.companyName },
          { slug: generateSlug(data.companyName) }
        ]
      }
    })

    if (existingCompany) {
      return NextResponse.json(
        {
          success: false,
          message: "Company with this name already exists",
        },
        { status: 409 }
      )
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: data.changeManager.email }
    })

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User with this email already exists",
        },
        { status: 409 }
      )
    }

    // Validate project dates
    if (data.project.endDate <= data.project.startDate) {
      return NextResponse.json(
        {
          success: false,
          message: "Project end date must be after start date",
        },
        { status: 400 }
      )
    }

    // Create everything in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the company
      const company = await tx.company.create({
        data: {
          name: data.companyName,
          slug: generateSlug(data.companyName),
          sector: data.sector,
          description: data.description,
          website: data.website,
          companySize: data.companySize,
          status: data.status,
        },
      })

      // 2. Create the sales person
      const salesPerson = await tx.salesPerson.create({
        data: {
          firstName: data.salesPerson.firstName,
          lastName: data.salesPerson.lastName,
          email: data.salesPerson.email,
          phoneNumber: data.salesPerson.phoneNumber,
          companyId: company.id,
        },
      })

      // 3. Create the change manager (user)
      const changeManager = await tx.user.create({
        data: {
          firstName: data.changeManager.firstName,
          lastName: data.changeManager.lastName,
          name: `${data.changeManager.firstName} ${data.changeManager.lastName}`,
          email: data.changeManager.email,
          role: data.changeManager.role,
          jobTitle: data.changeManager.jobTitle,
          department: data.changeManager.department,
          phoneNumber: data.changeManager.phoneNumber,
          status: "ACTIVE",
          companyId: company.id,
        },
      })

      // 4. Create the project
      const project = await tx.project.create({
        data: {
          name: data.project.name,
          description: data.project.description,
          startDate: data.project.startDate,
          endDate: data.project.endDate,
          budget: data.project.budget,
          priority: data.project.priority,
          status: data.project.status,
          companyId: company.id,
          managerId: changeManager.id,
        },
      })

      return {
        company,
        salesPerson,
        changeManager,
        project,
      }
    })

    // Return success response
    return NextResponse.json({
      success: true,
      message: "Onboarding completed successfully",
      data: {
        company: {
          id: result.company.id,
          name: result.company.name,
          sector: result.company.sector,
          description: result.company.description,
          website: result.company.website,
          companySize: result.company.companySize,
          status: result.company.status,
          slug: result.company.slug,
        },
        salesPerson: {
          id: result.salesPerson.id,
          firstName: result.salesPerson.firstName,
          lastName: result.salesPerson.lastName,
          email: result.salesPerson.email,
          phoneNumber: result.salesPerson.phoneNumber,
        },
        changeManager: {
          id: result.changeManager.id,
          name: result.changeManager.name,
          email: result.changeManager.email,
          firstName: result.changeManager.firstName,
          lastName: result.changeManager.lastName,
          role: result.changeManager.role,
          jobTitle: result.changeManager.jobTitle,
          department: result.changeManager.department,
        },
        project: {
          id: result.project.id,
          name: result.project.name,
          description: result.project.description,
          startDate: result.project.startDate.toISOString(),
          endDate: result.project.endDate.toISOString(),
          status: result.project.status,
          priority: result.project.priority,
          budget: result.project.budget?.toNumber(),
        },
      },
    })

  } catch (error) {
    console.error('Onboarding API error:', error)
    
    // Handle Prisma known errors
    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          success: false,
          message: "A record with this information already exists",
        },
        { status: 409 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}