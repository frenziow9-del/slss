import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json([], { status: 200 })
  }

  const users = await prisma.user.findMany({
    where: { id: { not: session.user.id } },
    orderBy: { createdAt: "desc" },
    take: 3,
    select: {
      id: true,
      name: true,
      image: true,
      _count: { select: { followers: true } },
    },
  })

  return NextResponse.json(users)
}
