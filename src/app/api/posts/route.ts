import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const searchParams = req.nextUrl.searchParams
  const type = searchParams.get("type") || "feed"
  const userId = searchParams.get("userId")

  let posts

  if (type === "feed") {
    const following = await prisma.follow.findMany({
      where: { followerId: session.user.id },
      select: { followingId: true },
    })
    const followingIds = following.map((f) => f.followingId)

    const include = {
      author: { select: { id: true, name: true, image: true } as const },
      _count: { select: { likes: true, comments: true } as const },
      likes: { where: { userId: session.user.id }, select: { id: true } as const },
    }

    if (followingIds.length === 0) {
      posts = await prisma.post.findMany({
        orderBy: { createdAt: "desc" },
        include,
        take: 50,
      })
    } else {
      const [followedPosts, otherPosts] = await Promise.all([
        prisma.post.findMany({
          where: { authorId: { in: followingIds } },
          orderBy: { createdAt: "desc" },
          include,
          take: 40,
        }),
        prisma.post.findMany({
          where: { authorId: { notIn: followingIds } },
          orderBy: { createdAt: "desc" },
          include,
          take: 10,
        }),
      ])
      const map = new Map<string, typeof followedPosts[0]>()
      for (const p of [...followedPosts, ...otherPosts]) {
        if (!map.has(p.id)) map.set(p.id, p)
      }
      posts = Array.from(map.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    }
  } else if (type === "user" && userId) {
    posts = await prisma.post.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, name: true, image: true } },
        _count: { select: { likes: true, comments: true } },
        likes: { where: { userId: session.user.id }, select: { id: true } },
      },
      take: 50,
    })
  } else {
    posts = await prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, name: true, image: true } },
        _count: { select: { likes: true, comments: true } },
        likes: { where: { userId: session.user.id }, select: { id: true } },
      },
      take: 50,
    })
  }

  const result = posts.map((post) => ({
    ...post,
    isLiked: post.likes.length > 0,
    likes: undefined,
  }))

  return NextResponse.json(result)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { content, image } = await req.json()

  if (!content?.trim() && !image) {
    return NextResponse.json({ error: "Content or media is required" }, { status: 400 })
  }

  const post = await prisma.post.create({
    data: {
      content,
      image,
      authorId: session.user.id,
    },
    include: {
      author: { select: { id: true, name: true, image: true } },
      _count: { select: { likes: true, comments: true } },
    },
  })

  return NextResponse.json({ ...post, isLiked: false }, { status: 201 })
}
