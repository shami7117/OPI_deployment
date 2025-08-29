// app/api/(tenant)/[company]/employees/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, Role } from '@prisma/client'

const prisma = new PrismaClient()

// GET employees for a company
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ company: string }> }
) {
  try {
    const { company } = await params
    const slug = company
    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role')

    const companyData = await prisma.company.findUnique({
      where: { slug },
      select: { id: true }
    })

    if (!companyData) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }

    const whereClause: any = { companyId: companyData.id }
    if (role === 'CHANGE_MANAGER') {
      whereClause.role = { in: ['MANAGER', 'ADMIN', 'OWNER'] }
    } else if (role) {
      whereClause.role = role
    }

    const employees = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        name: true,
        email: true,
        role: true,
        status: true,
        jobTitle: true,
        department: true,
        phoneNumber: true,
        createdAt: true,
        streamMemberships: {
          where: { status: 'ACTIVE' },
          select: {
            streamId: true,
            stream: {
              select: {
                id: true,
                name: true,
                project: { select: { id: true, name: true } }
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ employees })
  } catch (error) {
    console.error('Error fetching employees:', error)
    return NextResponse.json(
      { error: 'Failed to fetch employees' },
      { status: 500 }
    )
  }
}

// POST create a new employee for a company
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ company: string }> }
) {
  try {
    const { company } = await params
    const slug = company
    const body = await request.json()
    const {
      firstName,
      lastName,
      email,
      jobTitle,
      department,
      phoneNumber,
      role = 'EMPLOYEE',
      streamId
    } = body

    if (!firstName || !lastName || !email) {
      return NextResponse.json(
        { error: 'First name, last name, and email are required' },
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

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    const result = await prisma.$transaction(async (tx) => {
      // Create employee
      const employee = await tx.user.create({
        data: {
          firstName,
          lastName,
          name: `${firstName} ${lastName}`,
          email,
          jobTitle,
          department,
          phoneNumber,
          role: role as Role,
          status: 'ACTIVE',
          companyId: companyData.id
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          name: true,
          email: true,
          role: true,
          status: true,
          jobTitle: true,
          department: true,
          phoneNumber: true,
          createdAt: true
        }
      })

      // Add to stream if specified
      if (streamId) {
        const stream = await tx.stream.findFirst({
          where: { id: streamId, companyId: companyData.id }
        })

        if (stream) {
          await tx.streamMember.create({
            data: {
              streamId,
              userId: employee.id,
              status: 'ACTIVE'
            }
          })
        }
      }

      return employee
    })

    return NextResponse.json({
      employee: result,
      message: 'Employee created successfully'
    })
  } catch (error) {
    console.error('Error creating employee:', error)
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create employee' },
      { status: 500 }
    )
  }
}