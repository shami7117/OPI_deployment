// app/api/companies/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Types for the response
interface CompanyListItem {
  id: string
  slug: string
  companyName: string
  status: "ACTIVE" | "PAUSED" | "NON_ACTIVE"
  onboardingDate: string
  salesPerson: {
    firstName: string
    lastName: string
    email: string
  } | null
  activeProjects: number
  activeEmployees: number
  activeStreams: number
  size: string
  createdAt: string
  sector: string
  description: string | null
  website: string | null
}

interface PaginationInfo {
  currentPage: number
  totalPages: number
  totalCount: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

interface ApiResponse {
  companies: CompanyListItem[]
  pagination: PaginationInfo
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Extract query parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    
    // Validate pagination parameters
    const validPage = Math.max(1, page)
    const validLimit = Math.min(Math.max(1, limit), 100) // Cap at 100 items per page
    const skip = (validPage - 1) * validLimit

    // Build where clause for filtering
    const whereClause: any = {}
    
    // Search filter - search in company name, sector, and sales person name
    if (search && search.trim()) {
      whereClause.OR = [
        {
          name: {
            contains: search.trim(),
            mode: 'insensitive' as const
          }
        },
        {
          sector: {
            contains: search.trim(),
            mode: 'insensitive' as const
          }
        },
        {
          salesPerson: {
            OR: [
              {
                firstName: {
                  contains: search.trim(),
                  mode: 'insensitive' as const
                }
              },
              {
                lastName: {
                  contains: search.trim(),
                  mode: 'insensitive' as const
                }
              }
            ]
          }
        }
      ]
    }

    // Status filter
    if (status && status !== 'all') {
      whereClause.status = status.toUpperCase()
    }

    // Execute queries in parallel for better performance
    const [companies, totalCount] = await Promise.all([
      prisma.company.findMany({
        where: whereClause,
        select: {
          id: true,
          slug: true,
          name: true,
          status: true,
          onboardedAt: true,
          sector: true,
          description: true,
          website: true,
          companySize: true,
          createdAt: true,
          salesPerson: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            }
          },
          _count: {
            select: {
              projects: {
                where: {
                  status: 'ACTIVE'
                }
              },
              users: {
                where: {
                  status: 'ACTIVE'
                }
              },
              streams: {
                where: {
                  status: 'ACTIVE'
                }
              }
            }
          }
        },
        orderBy: {
          onboardedAt: 'desc' // Most recently onboarded first
        },
        skip,
        take: validLimit,
      }),
      prisma.company.count({
        where: whereClause
      })
    ])

    // Transform the data to match frontend expectations
    const transformedCompanies: CompanyListItem[] = companies.map(company => ({
      id: company.id,
      slug: company.slug,
      companyName: company.name,
      status: company.status as "ACTIVE" | "PAUSED" | "NON_ACTIVE",
      onboardingDate: company.onboardedAt.toISOString(),
      salesPerson: company.salesPerson,
      activeProjects: company._count.projects,
      activeEmployees: company._count.users,
      activeStreams: company._count.streams,
      size: company.companySize,
      createdAt: company.createdAt.toISOString(),
      sector: company.sector,
      description: company.description,
      website: company.website,
    }))

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / validLimit)
    const hasNextPage = validPage < totalPages
    const hasPreviousPage = validPage > 1

    const paginationInfo: PaginationInfo = {
      currentPage: validPage,
      totalPages,
      totalCount,
      hasNextPage,
      hasPreviousPage,
    }

    const response: ApiResponse = {
      companies: transformedCompanies,
      pagination: paginationInfo,
    }

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300', // Cache for 1 minute, serve stale for 5 minutes
      }
    })

  } catch (error) {
    console.error('Error fetching companies:', error)
    
    return NextResponse.json(
      {
        error: 'Failed to fetch companies',
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// Optional: Add POST method for creating companies (admin functionality)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const {
      name,
      slug,
      sector,
      description,
      website,
      companySize,
      salesPerson
    } = body

    // Validate required fields
    if (!name || !slug || !sector) {
      return NextResponse.json(
        { error: 'Name, slug, and sector are required' },
        { status: 400 }
      )
    }

    // Check if slug is unique
    const existingCompany = await prisma.company.findUnique({
      where: { slug }
    })

    if (existingCompany) {
      return NextResponse.json(
        { error: 'Company with this slug already exists' },
        { status: 409 }
      )
    }

    // Create company with optional sales person
    const newCompany = await prisma.company.create({
      data: {
        name,
        slug,
        sector,
        description,
        website,
        companySize: companySize || 'SMALL',
        salesPerson: salesPerson ? {
          create: {
            firstName: salesPerson.firstName,
            lastName: salesPerson.lastName,
            email: salesPerson.email,
            phoneNumber: salesPerson.phoneNumber,
          }
        } : undefined,
      },
      include: {
        salesPerson: true,
        _count: {
          select: {
            projects: true,
            users: true,
            streams: true,
          }
        }
      }
    })

    return NextResponse.json(
      {
        company: newCompany,
        message: 'Company created successfully'
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Error creating company:', error)
    
    return NextResponse.json(
      {
        error: 'Failed to create company',
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}