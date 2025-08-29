// app/api/(tenant)/[company]/streams/[streamId]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getRequestContext } from '@/lib/context'
import { isSuper } from '@/lib/rbac'

const prisma = new PrismaClient()

// GET single stream details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ company: string; streamId: string }> }
) {
  try {
    const { company: slug, streamId } = await params
    const { user, company } = await getRequestContext({ company: slug })
        console.log("slug, streamId", slug, streamId);

    if (!user || !company) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const stream = await prisma.stream.findFirst({
      where: { 
        id: streamId, 
        companyId: company.id 
      },
      include: {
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
                jobTitle: true,
                image: true
              }
            }
          }
        },
        _count: { select: { members: true } }
      }
    })

    if (!stream) {
      return NextResponse.json({ error: 'Stream not found' }, { status: 404 })
    }

    return NextResponse.json({ stream })
  } catch (error) {
    console.error('Error fetching stream:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stream' },
      { status: 500 }
    )
  }
}

// PATCH update stream
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ company: string; streamId: string }> }
) {
  try {
    const { company: slug, streamId } = await params
    const { user, company } = await getRequestContext({ company: slug })
    
    if (!user || !company) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      name,
      description,
      startDate,
      endDate,
      status,
      managerId,
      emailFrequency,
      emailStartDate,
      emailEndDate
    } = body

    const stream = await prisma.stream.findFirst({
      where: { id: streamId, companyId: company.id },
      include: { project: true }
    })

    if (!stream) {
      return NextResponse.json({ error: 'Stream not found' }, { status: 404 })
    }

    // Check permissions
    if (!(isSuper(user.role) || stream.managerId === user.id || stream.project.managerId === user.id)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Validate manager if provided
    if (managerId && managerId !== stream.managerId) {
      const manager = await prisma.user.findFirst({
        where: {
          id: managerId,
          companyId: company.id,
          role: { in: ['MANAGER', 'ADMIN', 'OWNER'] }
        }
      })

      if (!manager) {
        return NextResponse.json(
          { error: 'Manager not found or invalid' },
          { status: 404 }
        )
      }
    }

    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (description !== undefined) updateData.description = description
    if (startDate !== undefined) updateData.startDate = new Date(startDate)
    if (endDate !== undefined) updateData.endDate = new Date(endDate)
    if (status !== undefined) updateData.status = status
    if (managerId !== undefined) updateData.managerId = managerId
    if (emailFrequency !== undefined) updateData.emailFrequency = emailFrequency
    if (emailStartDate !== undefined) updateData.emailStartDate = emailStartDate ? new Date(emailStartDate) : null
    if (emailEndDate !== undefined) updateData.emailEndDate = emailEndDate ? new Date(emailEndDate) : null

    const updatedStream = await prisma.stream.update({
      where: { id: streamId },
      data: updateData,
      include: {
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
                jobTitle: true,
                image: true
              }
            }
          }
        }
      }
    })

    return NextResponse.json({
      stream: updatedStream,
      message: 'Stream updated successfully'
    })
  } catch (error) {
    console.error('Error updating stream:', error)
    return NextResponse.json(
      { error: 'Failed to update stream' },
      { status: 500 }
    )
  }
}