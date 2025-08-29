// app/api/(tenant)/[company]/streams/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET all streams for a company (optionally filter by project)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ company: string }> }
) {
  try {
    const { company } = await params
    const slug = company
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')

    const companyData = await prisma.company.findUnique({
      where: { slug },
      select: { id: true }
    })

    if (!companyData) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }

    const whereClause: any = { companyId: companyData.id }
    if (projectId) {
      whereClause.projectId = projectId
    }

    const streams = await prisma.stream.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        description: true,
        startDate: true,
        endDate: true,
        status: true,
        emailFrequency: true,
        emailStartDate: true,
        emailEndDate: true,
        createdAt: true,
        project: {
          select: { id: true, name: true, status: true }
        },
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
            email: true,
            role: true
          }
        },
        members: {
          where: { status: 'ACTIVE' },
          select: {
            userId: true,
            status: true,
            assignedAt: true,
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                name: true,
                email: true,
                role: true,
                jobTitle: true
              }
            }
          }
        },
        _count: { select: { members: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ streams })
  } catch (error) {
    console.error('Error fetching streams:', error)
    return NextResponse.json(
      { error: 'Failed to fetch streams' },
      { status: 500 }
    )
  }
}

// POST create new stream for a company
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ company: string }> }
) {
  try {
    const { company } = await params
    const slug = company
    const body = await request.json()

    const {
      projectId,
      name,
      description,
      startDate,
      endDate,
      status = 'ACTIVE',
      managerId,
      emailFrequency,
      emailStartDate,
      emailEndDate
    } = body

    if (!projectId || !name || !startDate || !endDate || !managerId || !emailFrequency) {
      return NextResponse.json(
        { error: 'Project ID, name, dates, manager, and email frequency are required' },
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

    // Verify project belongs to company
    const project = await prisma.project.findFirst({
      where: { id: projectId, companyId: companyData.id }
    })

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found or access denied' },
        { status: 404 }
      )
    }

    // Verify manager belongs to company
    const manager = await prisma.user.findFirst({
      where: {
        id: managerId,
        companyId: companyData.id,
        role: { in: ['MANAGER', 'ADMIN', 'OWNER'] }
      }
    })

    if (!manager) {
      return NextResponse.json(
        { error: 'Manager not found or invalid' },
        { status: 404 }
      )
    }

    const stream = await prisma.stream.create({
      data: {
        name,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status,
        emailFrequency,
        emailStartDate: emailStartDate ? new Date(emailStartDate) : null,
        emailEndDate: emailEndDate ? new Date(emailEndDate) : null,
        projectId,
        companyId: companyData.id,
        managerId
      },
      include: {
        project: { select: { id: true, name: true } },
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
            email: true,
            role: true
          }
        },
        _count: { select: { members: true } }
      }
    })

    return NextResponse.json({
      stream,
      message: 'Stream created successfully'
    })
  } catch (error) {
    console.error('Error creating stream:', error)
    return NextResponse.json(
      { error: 'Failed to create stream' },
      { status: 500 }
    )
  }
}