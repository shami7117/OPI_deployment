// app/api/(tenant)/[company]/streams/[streamId]/members/[userId]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getRequestContext } from '@/lib/context'
import { isSuper } from '@/lib/rbac'

const prisma = new PrismaClient()

// DELETE remove employee from stream
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ company: string; streamId: string; userId: string }> }
) {
  try {
    const { company: slug, streamId, userId } = await params
    const { user, company } = await getRequestContext({ company: slug })
    
    if (!user || !company) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify stream belongs to company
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

    // Verify user belongs to company
    const targetUser = await prisma.user.findFirst({
      where: { id: userId, companyId: company.id }
    })

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check if user is a member of the stream
    const membership = await prisma.streamMember.findUnique({
      where: {
        streamId_userId: { streamId, userId }
      }
    })

    if (!membership) {
      return NextResponse.json(
        { error: 'User is not a member of this stream' },
        { status: 400 }
      )
    }

    // Remove the membership
    await prisma.streamMember.delete({
      where: {
        streamId_userId: { streamId, userId }
      }
    })

    return NextResponse.json({
      message: 'Employee removed from stream successfully'
    })
  } catch (error) {
    console.error('Error removing employee from stream:', error)
    return NextResponse.json(
      { error: 'Failed to remove employee from stream' },
      { status: 500 }
    )
  }
}

// PATCH update member status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ company: string; streamId: string; userId: string }> }
) {
  try {
    const { company: slug, streamId, userId } = await params
    const { user, company } = await getRequestContext({ company: slug })
    
    if (!user || !company) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { status } = body

    if (!status || !['ACTIVE', 'PAUSED', 'NON_ACTIVE'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    // Verify stream belongs to company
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

    // Verify user belongs to company
    const targetUser = await prisma.user.findFirst({
      where: { id: userId, companyId: company.id }
    })

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Update membership status
    const updatedMembership = await prisma.streamMember.update({
      where: {
        streamId_userId: { streamId, userId }
      },
      data: { status },
      include: {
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
    })

    return NextResponse.json({
      membership: updatedMembership,
      message: 'Member status updated successfully'
    })
  } catch (error) {
    console.error('Error updating member status:', error)
    return NextResponse.json(
      { error: 'Failed to update member status' },
      { status: 500 }
    )
  }
}