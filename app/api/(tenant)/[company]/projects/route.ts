// app/api/(tenant)/[company]/projects/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET all projects for a company by slug
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ company: string }> }
) {
  try {
    const { company } = await params
    const slug = company

    const companyData = await prisma.company.findUnique({
      where: { slug },
      select: { id: true }
    })

    if (!companyData) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }

    const projects = await prisma.project.findMany({
      where: { companyId: companyData.id },
      select: {
        id: true,
        name: true,
        description: true,
        startDate: true,
        endDate: true,
        budget: true,
        priority: true,
        status: true,
        createdAt: true,
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
            email: true,
            role: true,
            jobTitle: true
          }
        },
        streams: {
          where: { status: 'ACTIVE' },
          select: {
            id: true,
            name: true,
            description: true,
            status: true,
            manager: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                name: true
              }
            },
            _count: { select: { members: true } }
          }
        },
        _count: { select: { streams: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ projects })
  } catch (error) {
    console.error('Error fetching projects:', error)
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    )
  }
}

// POST create new project for a company by slug
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ company: string }> }
) {
  try {
    const { company } = await params
    const slug = company
    const body = await request.json()

    const {
      name,
      description,
      startDate,
      endDate,
      budget,
      priority = 'MEDIUM',
      status = 'ACTIVE',
      managerId,
      newManager
    } = body

    if (!name || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Name, start date, and end date are required' },
        { status: 400 }
      )
    }

    const companyData = await prisma.company.findUnique({
      where: { slug },
      select: { id: true }
    })

    if (!companyData) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }

    const result = await prisma.$transaction(async (tx) => {
      let projectManagerId = managerId

      // Create new manager if provided
      if (newManager && !managerId) {
        const createdManager = await tx.user.create({
          data: {
            email: newManager.email,
            firstName: newManager.firstName,
            lastName: newManager.lastName,
            name: `${newManager.firstName} ${newManager.lastName}`,
            jobTitle: newManager.jobTitle,
            department: newManager.department,
            phoneNumber: newManager.phoneNumber,
            role: 'MANAGER',
            status: 'ACTIVE',
            companyId: companyData.id
          }
        })
        projectManagerId = createdManager.id
      }

      if (!projectManagerId) {
        throw new Error('Manager is required - either select existing or create new')
      }

      // Create project
      const project = await tx.project.create({
        data: {
          name,
          description,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          budget: budget ? parseFloat(budget.toString()) : null,
          priority,
          status,
          companyId: companyData.id,
          managerId: projectManagerId
        },
        include: {
          manager: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              name: true,
              email: true,
              role: true,
              jobTitle: true
            }
          },
          _count: { select: { streams: true } }
        }
      })

      return project
    })

    return NextResponse.json({
      project: result,
      message: 'Project created successfully'
    })
  } catch (error) {
    console.error('Error creating project:', error)

    if (error instanceof Error && error.message.includes('Manager is required')) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    )
  }
}