import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const { id } = await params

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      _count: { select: { posts: true, followers: true, following: true } },
    },
  })

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  let isFollowing = false
  if (session?.user?.id && session.user.id !== id) {
    const follow = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId: session.user.id, followingId: id } },
    })
    isFollowing = !!follow
  }

  const { password, ...userWithoutPassword } = user
  return NextResponse.json({ ...userWithoutPassword, isFollowing })
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  if (session.user.id !== id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { name, bio, image } = await req.json()

  const user = await prisma.user.update({
    where: { id },
    data: { name, bio, image },
    include: {
      _count: { select: { posts: true, followers: true, following: true } },
    },
  })

  const { password, ...userWithoutPassword } = user
  return NextResponse.json({ ...userWithoutPassword, isFollowing: false })
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  if (session.user.id !== id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await prisma.user.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
