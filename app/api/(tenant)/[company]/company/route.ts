// app/api/(tenant)/[company]/company/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET company by slug
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ company: string }> }
) {
  try {
    const { company } = await params
    const slug = company

    const companyData = await prisma.company.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        name: true,
        sector: true,
        description: true,
        website: true,
        companySize: true,
        status: true,
        onboardedAt: true,
        createdAt: true,
        updatedAt: true,
        salesPerson: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phoneNumber: true
          }
        },
        users: {
          where: { status: 'ACTIVE' },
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
            phoneNumber: true
          }
        },
        projects: {
          where: { status: 'ACTIVE' },
          select: {
            id: true,
            name: true,
            description: true,
            startDate: true,
            endDate: true,
            budget: true,
            priority: true,
            status: true,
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
            _count: {
              select: {
                streams: true
              }
            }
          }
        },
        streams: {
          where: { status: 'ACTIVE' },
          select: {
            id: true,
            name: true,
            description: true,
            startDate: true,
            endDate: true,
            status: true,
            emailFrequency: true,
            emailStartDate: true,
            emailEndDate: true,
            project: {
              select: {
                id: true,
                name: true
              }
            },
            manager: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                name: true,
                email: true
              }
            },
            _count: {
              select: {
                members: true
              }
            }
          }
        },
        _count: {
          select: {
            users: true,
            projects: true,
            streams: true
          }
        }
      }
    })

    if (!companyData) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }

    // Calculate active counts
    const activeUsers = companyData.users.filter(u => u.status === 'ACTIVE').length
    const activeProjects = companyData.projects.filter(p => p.status === 'ACTIVE').length
    const activeStreams = companyData.streams.filter(s => s.status === 'ACTIVE').length

    const responseData = {
      ...companyData,
      _count: {
        ...companyData._count,
        activeUsers,
        activeProjects,
        activeStreams
      }
    }

    return NextResponse.json({ company: responseData })
  } catch (error) {
    console.error('Error fetching company:', error)
    return NextResponse.json(
      { error: 'Failed to fetch company data' },
      { status: 500 }
    )
  }
}

// PUT update company by slug
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ company: string }> }
) {
  try {
    const { company } = await params
    const slug = company
    const body = await request.json()
    const { name, sector, description, website, status, companySize, salesPerson } = body

    // Use transaction for consistency
    const result = await prisma.$transaction(async (tx) => {
      const updatedCompany = await tx.company.update({
        where: { slug },
        data: {
          ...(name && { name }),
          ...(sector && { sector }),
          ...(description !== undefined && { description }),
          ...(website !== undefined && { website }),
          ...(status && { status }),
          ...(companySize && { companySize })
        }
      })

      if (salesPerson) {
        await tx.salesPerson.upsert({
          where: { companyId: updatedCompany.id },
          update: {
            firstName: salesPerson.firstName,
            lastName: salesPerson.lastName,
            email: salesPerson.email,
            phoneNumber: salesPerson.phoneNumber || null
          },
          create: {
            companyId: updatedCompany.id,
            firstName: salesPerson.firstName,
            lastName: salesPerson.lastName,
            email: salesPerson.email,
            phoneNumber: salesPerson.phoneNumber || null
          }
        })
      }

      return updatedCompany
    })

    return NextResponse.json({
      company: result,
      message: 'Company updated successfully'
    })
  } catch (error) {
    console.error('Error updating company:', error)
    return NextResponse.json(
      { error: 'Failed to update company' },
      { status: 500 }
    )
  }
}