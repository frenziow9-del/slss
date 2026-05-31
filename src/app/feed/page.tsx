"use client"

import { useState, useEffect, useCallback } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import PostCard from "@/components/PostCard"
import CreatePost from "@/components/CreatePost"
import NavSidebar from "@/components/NavSidebar"

export default function FeedPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/posts?type=feed")
      if (res.ok) {
        setPosts(await res.json())
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login")
    } else if (status === "authenticated") {
      fetchPosts()
    }
  }, [status, router, fetchPosts])

  if (status === "loading") {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center text-gray-400 dark:text-gray-500">
        Загрузка...
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto flex gap-6 px-4 py-4">
      <aside className="hidden lg:block w-56 shrink-0">
        <div className="sticky top-20">
          <NavSidebar />
        </div>
      </aside>

      <div className="flex-1 max-w-2xl space-y-3">
        <CreatePost onCreated={fetchPosts} />

        {loading ? (
          <div className="p-8 text-center text-gray-400">Загрузка постов...</div>
        ) : posts.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            Постов пока нет. Подпишитесь на пользователей, чтобы увидеть их посты!
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post: any) => (
              <PostCard key={post.id} post={post} onUpdate={fetchPosts} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
