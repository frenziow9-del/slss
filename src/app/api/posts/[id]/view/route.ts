import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.postView.findUnique({
    where: { userId_postId: { userId: session.user.id, postId: id } },
  })
  if (existing) {
    return NextResponse.json({ counted: false })
  }

  await prisma.$transaction([
    prisma.postView.create({
      data: { userId: session.user.id, postId: id },
    }),
    prisma.post.update({
      where: { id },
      data: { views: { increment: 1 } },
    }),
  ])

  return NextResponse.json({ counted: true })
}
