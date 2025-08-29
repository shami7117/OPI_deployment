// File: app/api/(tenant)/[company]/users/[userId]/status/route.ts
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string; company: string }> }
) {
  try {
    // Await the params Promise
    const resolvedParams = await params
    const { userId, company } = resolvedParams

    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { status } = await req.json()

    if (!["ACTIVE", "NON_ACTIVE"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be ACTIVE or NON_ACTIVE" },
        { status: 400 }
      )
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { company: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Validate company context if needed
    if (user.company.slug !== company) {
      return NextResponse.json({ error: "Invalid company context" }, { status: 403 })
    }

    // Check if current user has permission to update status
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id }
    })

    if (!currentUser || currentUser.companyId !== user.companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    // Only managers, admins, and owners can update employee status
    if (!["MANAGER", "ADMIN", "OWNER"].includes(currentUser.role)) {
      return NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      )
    }

    // Update user status
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { status },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        role: true,
      }
    })

    // If setting to NON_ACTIVE, remove from all stream memberships
    if (status === "NON_ACTIVE") {
      await prisma.streamMember.updateMany({
        where: { userId: userId },
        data: { status: "NON_ACTIVE" }
      })
    }

    return NextResponse.json({ 
      user: updatedUser,
      message: "User status updated successfully"
    })
  } catch (error) {
    console.error("Error updating user status:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}