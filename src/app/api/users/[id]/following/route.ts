import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const { id } = await params

  const follows = await prisma.follow.findMany({
    where: { followerId: id },
    include: {
      following: {
        select: { id: true, name: true, image: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  const users = follows.map((f) => ({
    ...f.following,
    isFollowing: false,
  }))

  if (session?.user?.id) {
    const followingIds = users.map((u) => u.id)
    const myFollows = await prisma.follow.findMany({
      where: { followerId: session.user.id, followingId: { in: followingIds } },
      select: { followingId: true },
    })
    const followedSet = new Set(myFollows.map((f) => f.followingId))
    for (const u of users) {
      u.isFollowing = followedSet.has(u.id)
    }
  }

  return NextResponse.json(users)
}
