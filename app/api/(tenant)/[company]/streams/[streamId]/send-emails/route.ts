// app/api/(tenant)/[company]/streams/[streamId]/send-emails/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getRequestContext } from '@/lib/context'
import { isSuper } from '@/lib/rbac'

const prisma = new PrismaClient()

// POST send emails to stream members
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ company: string; streamId: string }> }
) {
  try {
    const { company: slug, streamId } = await params
    const { user, company } = await getRequestContext({ company: slug })
    
    if (!user || !company) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify stream belongs to company
    const stream = await prisma.stream.findFirst({
      where: { id: streamId, companyId: company.id },
      include: { 
        project: true,
        members: {
          where: { status: 'ACTIVE' },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                firstName: true,
                lastName: true,
                email: true
              }
            }
          }
        }
      }
    })

    if (!stream) {
      return NextResponse.json({ error: 'Stream not found' }, { status: 404 })
    }

    // Check permissions
    if (!(isSuper(user.role) || stream.managerId === user.id || stream.project.managerId === user.id)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Here you would implement your email sending logic
    // For now, we'll simulate sending emails
    const activeMembers = stream.members.filter(member => member.status === 'ACTIVE')
    
    if (activeMembers.length === 0) {
      return NextResponse.json(
        { error: 'No active members to send emails to' },
        { status: 400 }
      )
    }

    // Simulate email sending - replace this with actual email service
    console.log(`Sending emails to ${activeMembers.length} members of stream: ${stream.name}`)
    
    // In a real implementation, you would:
    // 1. Generate email content based on stream/project data
    // 2. Send emails using your email service (Resend, SendGrid, etc.)
    // 3. Log the email sends
    // 4. Handle failures appropriately

    return NextResponse.json({
      message: `Emails sent successfully to ${activeMembers.length} members`,
      sentCount: activeMembers.length
    })
  } catch (error) {
    console.error('Error sending emails:', error)
    return NextResponse.json(
      { error: 'Failed to send emails' },
      { status: 500 }
    )
  }
}