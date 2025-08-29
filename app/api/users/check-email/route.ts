// app/api/users/check-email/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Email parameter is required' 
        },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid email format' 
        },
        { status: 400 }
      )
    }

    // Check if user exists with this email
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true } // Only select id for performance
    })

    return NextResponse.json({
      exists: !!existingUser,
      success: true
    })

  } catch (error) {
    console.error('Check email API error:', error)
    
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
        exists: false // Default to false on error for safety
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}