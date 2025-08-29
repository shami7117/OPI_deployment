// app/api/(tenant)/[company]/streams/[streamId]/members/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// POST add an employee to a stream
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ company: string; streamId: string }> }
) {
  try {
    // Await the params Promise
    const { company: slug, streamId } = await params
    const body = await request.json()
    const { employeeId } = body

    if (!employeeId) {
      return NextResponse.json(
        { error: 'Employee ID is required' },
        { status: 400 }
      )
    }

    const company = await prisma.company.findUnique({
      where: { slug },
      select: { id: true }
    })

    if (!company) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }

    // Verify stream belongs to company
    const stream = await prisma.stream.findFirst({
      where: { id: streamId, companyId: company.id }
    })
    if (!stream) {
      return NextResponse.json(
        { error: 'Stream not found or access denied' },
        { status: 404 }
      )
    }

    // Verify employee belongs to company
    const employee = await prisma.user.findFirst({
      where: { id: employeeId, companyId: company.id }
    })
    if (!employee) {
      return NextResponse.json(
        { error: 'Employee not found or access denied' },
        { status: 404 }
      )
    }

    // Check if already a member
    const existingMember = await prisma.streamMember.findUnique({
      where: {
        streamId_userId: { streamId, userId: employeeId }
      }
    })
    if (existingMember) {
      return NextResponse.json(
        { error: 'Employee is already a member of this stream' },
        { status: 400 }
      )
    }

    const streamMember = await prisma.streamMember.create({
      data: {
        streamId,
        userId: employeeId,
        status: 'ACTIVE'
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    })

    return NextResponse.json({
      member: streamMember,
      message: 'Employee added to stream successfully'
    })
  } catch (error) {
    console.error('Error adding employee to stream:', error)
    return NextResponse.json(
      { error: 'Failed to add employee to stream' },
      { status: 500 }
    )
  }
}