// app/api/[company]/users/route.ts
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getRequestContext } from '@/lib/context'
import { Role, EntityStatus } from '@prisma/client'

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

    // Get query parameters
    const { searchParams } = new URL(request.url)
    const rolesParam = searchParams.get('roles')
    const statusParam = searchParams.get('status') || 'ACTIVE'

    // Convert string[] -> Role[]
    const roles = rolesParam
      ? (rolesParam.split(',').filter((r): r is Role =>
          Object.values(Role).includes(r as Role)
        ))
      : undefined

    const users = await prisma.user.findMany({
      where: {
        companyId: companyData.id,
        ...(roles && { role: { in: roles } }),
        status: statusParam as EntityStatus,
      },
      select: {
        id: true,
        name: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        jobTitle: true,
        department: true,
        phoneNumber: true,
        status: true,
        createdAt: true,
      },
      orderBy: [
        { role: 'asc' },
        { name: 'asc' },
      ],
    })

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    )
  }
}
