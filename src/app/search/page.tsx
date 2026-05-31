"use client"

import { Suspense } from "react"
import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import PostCard from "@/components/PostCard"
import NavSidebar from "@/components/NavSidebar"
import Avatar from "@/components/Avatar"
import Link from "next/link"

function SearchContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const query = searchParams.get("q") || ""

  const [users, setUsers] = useState<any[]>([])
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login")
    }
  }, [status, router])

  useEffect(() => {
    if (!query || status !== "authenticated") return

    setLoading(true)
    fetch(`/api/search?q=${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((data) => {
        setUsers(data.users || [])
        setPosts(data.posts || [])
      })
      .finally(() => setLoading(false))
  }, [query, status])

  if (status === "loading") {
    return <div className="max-w-2xl mx-auto p-8 text-center text-gray-400">Загрузка...</div>
  }

  return (
    <div className="max-w-6xl mx-auto flex gap-6 px-4 py-4">
      <aside className="hidden lg:block w-56 shrink-0">
        <div className="sticky top-20">
          <NavSidebar />
        </div>
      </aside>

      <div className="flex-1 max-w-2xl">
        <div className="border border-black/10 rounded-xl bg-white dark:border-white/10 dark:bg-[#222224]">
          <div className="p-4 border-b border-black/10 dark:border-white/10">
            <h1 className="text-xl font-bold dark:text-white">
              Результаты поиска по &quot;{query}&quot;
            </h1>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-400">Поиск...</div>
          ) : (
            <>
              {users.length > 0 && (
                <div className="border-b border-black/10 dark:border-white/10">
                  <h2 className="font-bold px-4 py-2 text-sm text-gray-500 dark:text-gray-400">ПОЛЬЗОВАТЕЛИ</h2>
                  {users.map((user) => (
                    <Link
                      key={user.id}
                      href={`/profile/${user.id}`}
                      className="flex items-center gap-3 p-4 hover:bg-black/5 transition border-b border-black/5 dark:border-white/10 dark:hover:bg-[#2c2c2f]"
                    >
                      <Avatar name={user.name} />
                      <div>
                        <p className="font-medium text-sm dark:text-white">{user.name || "Аноним"}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{user._count.followers} подписчиков</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              <div>
                <h2 className="font-bold px-4 py-2 text-sm text-gray-500 border-b border-black/5 dark:border-white/10 dark:text-gray-400">
                  ПОСТЫ
                </h2>
                {posts.length === 0 && users.length === 0 ? (
                  <p className="p-8 text-center text-gray-400">Ничего не найдено</p>
                ) : (
                  <div className="space-y-0">
                    {posts.map((post: any) => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto p-8 text-center text-gray-400">Загрузка...</div>}>
      <SearchContent />
    </Suspense>
  )
}
