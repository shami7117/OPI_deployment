// File: app/api/users/[userId]/tags/route.ts
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { prisma } from "@/lib/prisma"
import { authOptions } from "@/lib/auth"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { userId } = await params

    const userTags = await prisma.userTag.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    return NextResponse.json({ tags: userTags })
  } catch (error) {
    console.error("Error fetching user tags:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { userId } = await params
    const { name } = await req.json()

    if (!name || !name.startsWith("#")) {
      return NextResponse.json(
        { error: "Invalid tag format. Tags must start with #" },
        { status: 400 }
      )
    }

    // Check if user exists and belongs to same company
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { company: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id }
    })

    if (!currentUser || currentUser.companyId !== user.companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    // Check if tag already exists (case-insensitive)
    const existingTag = await prisma.userTag.findFirst({
      where: {
        userId,
        name: {
          equals: name,
          mode: 'insensitive'
        }
      }
    })

    if (existingTag) {
      return NextResponse.json(
        { error: "Tag already exists" },
        { status: 409 }
      )
    }

    const newTag = await prisma.userTag.create({
      data: {
        name,
        userId,
      },
    })

    return NextResponse.json({ tag: newTag }, { status: 201 })
  } catch (error: any) {
    console.error("Error creating user tag:", error)
    
    // Handle unique constraint violation (fallback)
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Tag already exists" },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { userId } = await params
    const { searchParams } = new URL(req.url)
    const tagName = searchParams.get("name")

    if (!tagName) {
      return NextResponse.json({ error: "Tag name is required" }, { status: 400 })
    }

    // Check if user exists and belongs to same company
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id }
    })

    if (!currentUser || currentUser.companyId !== user.companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    // Check if tag exists before trying to delete
    const existingTag = await prisma.userTag.findFirst({
      where: {
        userId,
        name: tagName
      }
    })

    if (!existingTag) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 })
    }

    await prisma.userTag.delete({
      where: {
        id: existingTag.id
      },
    })

    return NextResponse.json({ message: "Tag deleted successfully" })
  } catch (error: any) {
    console.error("Error deleting user tag:", error)
    
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 })
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}