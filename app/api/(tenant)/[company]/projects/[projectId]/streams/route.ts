// app/api/[company]/projects/[projectId]/streams/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getRequestContext } from '@/lib/context'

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

    // Verify project belongs to company
    const project = await prisma.project.findUnique({
      where: { 
        id: projectId,
        companyId: companyData.id
      }
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const streams = await prisma.stream.findMany({
      where: {
        projectId,
        companyId: companyData.id
      },
      select: {
        id: true,
        name: true,
        description: true,
        startDate: true,
        endDate: true,
        status: true,
        projectId: true,
        emailFrequency: true,
        emailStartDate: true,
        emailEndDate: true,
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
            email: true,
            jobTitle: true
          }
        },
        _count: {
          select: {
            members: {
              where: {
                status: 'ACTIVE'
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ streams })
  } catch (error) {
    console.error('Error fetching project streams:', error)
    return NextResponse.json(
      { error: 'Failed to fetch streams' },
      { status: 500 }
    )
  }
}