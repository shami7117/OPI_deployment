// app/api/prompts/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma' // Adjust path as needed
import { authOptions } from '@/lib/auth' // Adjust path as needed

// Helper function to convert status between frontend and database
function frontendToDbStatus(status: 'active' | 'inactive' | 'paused'): 'ACTIVE' | 'NON_ACTIVE' | 'PAUSED' {
  switch (status) {
    case 'active': return 'ACTIVE'
    case 'inactive': return 'NON_ACTIVE'
    case 'paused': return 'PAUSED'
    default: return 'ACTIVE'
  }
}

function dbToFrontendStatus(status: 'ACTIVE' | 'NON_ACTIVE' | 'PAUSED'): 'active' | 'inactive' | 'paused' {
  switch (status) {
    case 'ACTIVE': return 'active'
    case 'NON_ACTIVE': return 'inactive'
    case 'PAUSED': return 'paused'
    default: return 'active'
  }
}

// GET /api/prompts/[id] - Get a single prompt
export async function GET(
  request: NextRequest,
  context: any
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Handle both sync and async params
    const params = context.params
    const id = typeof params.then === 'function' ? (await params).id : params.id

    // Get user with company info
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { company: true }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const prompt = await prisma.prompt.findFirst({
      where: {
        id,
        companyId: user.companyId // Ensure user can only access their company's prompts
      },
      include: {
        company: {
          select: { id: true, name: true }
        },
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        lastUpdatedBy: {
          select: { id: true, name: true, email: true }
        },
        project: {
          select: { id: true, name: true }
        }
      }
    })

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 })
    }

    // Transform for frontend
    const transformedPrompt = {
      ...prompt,
      status: dbToFrontendStatus(prompt.status),
      createdAt: prompt.createdAt.toISOString(),
      updatedAt: prompt.updatedAt.toISOString()
    }

    return NextResponse.json({ prompt: transformedPrompt })

  } catch (error) {
    console.error('Error fetching prompt:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/prompts/[id] - Update a prompt
export async function PUT(
  request: NextRequest,
  context: any
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Handle both sync and async params
    const params = context.params
    const id = typeof params.then === 'function' ? (await params).id : params.id

    // Get user with company info
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { company: true }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check if prompt exists and belongs to user's company
    const existingPrompt = await prisma.prompt.findFirst({
      where: {
        id,
        companyId: user.companyId
      }
    })

    if (!existingPrompt) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 })
    }

    const body = await request.json()
    const { name, content, status } = body

    // Validate required fields
    if (!name || !content) {
      return NextResponse.json(
        { error: 'Name and content are required' },
        { status: 400 }
      )
    }

    if (name.length < 3) {
      return NextResponse.json(
        { error: 'Name must be at least 3 characters long' },
        { status: 400 }
      )
    }

    if (content.length < 10) {
      return NextResponse.json(
        { error: 'Content must be at least 10 characters long' },
        { status: 400 }
      )
    }

    // Update the prompt
    const updatedPrompt = await prisma.prompt.update({
      where: { id },
      data: {
        name: name.trim(),
        content: content.trim(),
        status: frontendToDbStatus(status),
        lastUpdatedById: user.id
      },
      include: {
        company: {
          select: { id: true, name: true }
        },
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        lastUpdatedBy: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    // Transform for frontend
    const transformedPrompt = {
      ...updatedPrompt,
      status: dbToFrontendStatus(updatedPrompt.status),
      createdAt: updatedPrompt.createdAt.toISOString(),
      updatedAt: updatedPrompt.updatedAt.toISOString()
    }

    return NextResponse.json({ prompt: transformedPrompt })

  } catch (error) {
    console.error('Error updating prompt:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/prompts/[id] - Delete a prompt
export async function DELETE(
  request: NextRequest,
  context: any
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Handle both sync and async params
    const params = context.params
    const id = typeof params.then === 'function' ? (await params).id : params.id

    // Get user with company info
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { company: true }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check if prompt exists and belongs to user's company
    const existingPrompt = await prisma.prompt.findFirst({
      where: {
        id,
        companyId: user.companyId
      }
    })

    if (!existingPrompt) {
      return NextResponse.json({ error: 'Prompt not found' }, { status: 404 })
    }

    // Delete the prompt
    await prisma.prompt.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Prompt deleted successfully' })

  } catch (error) {
    console.error('Error deleting prompt:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}