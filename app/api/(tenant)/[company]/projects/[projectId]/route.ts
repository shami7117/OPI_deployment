// app/api/[company]/projects/[projectId]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getRequestContext } from '@/lib/context'
import { isSuper } from '@/lib/status'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ company: string; projectId: string }> }
) {
  try {
    const { company, projectId } = await params
    const { user, company: companyData } = await getRequestContext({ company })
    
    if (!user || !companyData) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const project = await prisma.project.findUnique({
      where: { 
        id: projectId,
        companyId: companyData.id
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

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    return NextResponse.json({ project })
  } catch (error) {
    console.error('Error fetching project:', error)
    return NextResponse.json(
      { error: 'Failed to fetch project' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ company: string; projectId: string }> }
) {
  try {
    const { company, projectId } = await params
    const { user, company: companyData } = await getRequestContext({ company })
    
    if (!user || !companyData) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const project = await prisma.project.findUnique({ 
      where: { 
        id: projectId,
        companyId: companyData.id
      } 
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Check permissions - only project manager, admin, or owner can update
    if (!(isSuper(user.role) || project.managerId === user.id)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { 
      name, 
      description, 
      startDate, 
      endDate, 
      budget, 
      priority, 
      status, 
      managerId,
      promptId 
    } = body

    // Validate manager exists if provided
    if (managerId) {
      const manager = await prisma.user.findUnique({
        where: { 
          id: managerId,
          companyId: companyData.id,
          status: 'ACTIVE'
        }
      })

      if (!manager) {
        return NextResponse.json({ error: 'Manager not found' }, { status: 400 })
      }
    }

    // Validate prompt exists if provided
    if (promptId) {
      const prompt = await prisma.prompt.findUnique({
        where: { 
          id: promptId,
          companyId: companyData.id,
          status: 'ACTIVE'
        }
      })

      if (!prompt) {
        return NextResponse.json({ error: 'Prompt not found' }, { status: 400 })
      }
    }

    // Update project
    const updatedProject = await prisma.project.update({
      where: { id: projectId },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(budget !== undefined && { budget: budget ? parseFloat(budget.toString()) : null }),
        ...(priority && { priority }),
        ...(status && { status }),
        ...(managerId && { managerId }),
        ...(promptId !== undefined && { 
          // Handle both setting and unsetting promptId
          prompts: promptId ? {
            connect: { id: promptId }
          } : {
            set: []
          }
        })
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

    return NextResponse.json({ 
      project: updatedProject,
      message: 'Project updated successfully' 
    })
  } catch (error) {
    console.error('Error updating project:', error)
    return NextResponse.json(
      { error: 'Failed to update project' },
      { status: 500 }
    )
  }
}