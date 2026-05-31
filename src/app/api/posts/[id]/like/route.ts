import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.like.findUnique({
    where: { userId_postId: { userId: session.user.id, postId: id } },
  })

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } })
    return NextResponse.json({ liked: false })
  }

  await prisma.like.create({
    data: { userId: session.user.id, postId: id },
  })

  const post = await prisma.post.findUnique({ where: { id }, select: { authorId: true } })
  if (post && post.authorId !== session.user.id) {
    await prisma.notification.create({
      data: {
        type: "like",
        userId: post.authorId,
        fromUserId: session.user.id,
        postId: id,
      },
    })
  }

  return NextResponse.json({ liked: true })
}
