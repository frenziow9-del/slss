import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const { content, image } = await req.json()

  if (!content?.trim() && !image) {
    return NextResponse.json({ error: "Content or media is required" }, { status: 400 })
  }

  const comment = await prisma.comment.create({
    data: {
      content: content || "",
      image,
      userId: session.user.id,
      postId: id,
    },
    include: {
      user: { select: { id: true, name: true, image: true } },
    },
  })

  const post = await prisma.post.findUnique({ where: { id }, select: { authorId: true } })
  if (post && post.authorId !== session.user.id) {
    await prisma.notification.create({
      data: {
        type: "comment",
        userId: post.authorId,
        fromUserId: session.user.id,
        postId: id,
      },
    })
  }

  return NextResponse.json(comment, { status: 201 })
}
