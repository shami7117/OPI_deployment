// app/api/[company]/prompts/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getRequestContext } from '@/lib/context'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ company: string }> }
) {
  try {
    const { company } = await params
    const { user, company: companyData } = await getRequestContext({ company })
    
    if (!user || !companyData) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const statusParam = searchParams.get('status') || 'ACTIVE'
    const projectId = searchParams.get('projectId')

    const prompts = await prisma.prompt.findMany({
      where: {
        companyId: companyData.id,
        status: statusParam as any,
        ...(projectId && { 
          OR: [
            { projectId },
            { projectId: null } // Include global prompts
          ]
        })
      },
      select: {
        id: true,
        name: true,
        content: true,
        status: true,
        projectId: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: [
        { projectId: 'asc' }, // Global prompts first (null values)
        { name: 'asc' }
      ]
    })

    return NextResponse.json({ prompts })
  } catch (error) {
    console.error('Error fetching prompts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch prompts' },
      { status: 500 }
    )
  }
}