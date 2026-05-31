import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const q = req.nextUrl.searchParams.get("q") || ""

  if (!q.trim()) {
    return NextResponse.json({ users: [], posts: [] })
  }

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { name: { contains: q } },
        { email: { contains: q } },
      ],
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      bio: true,
      _count: { select: { followers: true, following: true, posts: true } },
    },
    take: 20,
  })

  const posts = await prisma.post.findMany({
    where: { content: { contains: q } },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true, image: true } },
      _count: { select: { likes: true, comments: true } },
      likes: session?.user?.id
        ? { where: { userId: session.user.id }, select: { id: true } }
        : false,
    },
    take: 20,
  })

  const postsWithLiked = posts.map((post) => ({
    ...post,
    isLiked: Array.isArray(post.likes) ? post.likes.length > 0 : false,
    likes: undefined,
  }))

  return NextResponse.json({ users, posts: postsWithLiked })
}
