"use client"

import { useState, useEffect, useRef } from "react"
import { useSession, signOut } from "next-auth/react"
import { useParams, useRouter } from "next/navigation"
import PostCard from "@/components/PostCard"
import FollowButton from "@/components/FollowButton"
import FollowListModal from "@/components/FollowListModal"
import NavSidebar from "@/components/NavSidebar"
import Avatar from "@/components/Avatar"
import { formatDistanceToNow } from "date-fns"

export default function ProfilePage() {
  const { data: session, update } = useSession()
  const params = useParams()
  const router = useRouter()
  const userId = params.id as string

  const [user, setUser] = useState<any>(null)
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState("")
  const [bio, setBio] = useState("")
  const [saving, setSaving] = useState(false)
  const [followListType, setFollowListType] = useState<"following" | "followers" | null>(null)
  const avatarFileRef = useRef<File | null>(null)
  const originalImageRef = useRef<string | null>(null)

  const fetchProfile = async () => {
    try {
      const [userRes, postsRes] = await Promise.all([
        fetch(`/api/users/${userId}`),
        fetch(`/api/posts?type=user&userId=${userId}`),
      ])

      if (userRes.ok) setUser(await userRes.json())
      if (postsRes.ok) setPosts(await postsRes.json())
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [userId])

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    let imageUrl = undefined as string | undefined
    if (avatarFileRef.current) {
      const formData = new FormData()
      formData.append("avatar", avatarFileRef.current)
      const uploadRes = await fetch("/api/users/upload-avatar", {
        method: "POST",
        body: formData,
      })
      if (uploadRes.ok) {
        const data = await uploadRes.json()
        imageUrl = data.url
      }
    }

    const res = await fetch(`/api/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, bio, image: imageUrl }),
    })
    if (res.ok) {
      const updated = await res.json()
      setUser(updated)
      setEditing(false)
      try { await update() } catch {}
    }
    avatarFileRef.current = null
    setSaving(false)
  }

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    avatarFileRef.current = file
    const reader = new FileReader()
    reader.onload = (ev) => {
      setUser((prev: any) => ({ ...prev, image: ev.target?.result as string }))
    }
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  const handleDeleteAccount = async () => {
    if (!confirm("Вы уверены? Это действие нельзя отменить. Все ваши данные будут удалены.")) return
    if (!confirm("Точно удалить аккаунт?")) return
    const res = await fetch(`/api/users/${userId}`, { method: "DELETE" })
    if (res.ok) {
      await signOut({ redirect: false })
      router.push("/")
    }
  }

  if (loading) {
    return <div className="max-w-2xl mx-auto p-8 text-center text-gray-400">Загрузка...</div>
  }

  if (!user) {
    return <div className="max-w-2xl mx-auto p-8 text-center text-gray-400">Пользователь не найден</div>
  }

  const isOwnProfile = session?.user?.id === userId

  return (
    <div className="max-w-6xl mx-auto flex gap-6 px-4 py-4">
      <aside className="hidden lg:block w-56 shrink-0">
        <div className="sticky top-20">
          <NavSidebar />
        </div>
      </aside>

      <div className="flex-1 max-w-2xl">
        <div className="p-4 border border-black/10 rounded-2xl bg-white dark:border-white/10 dark:bg-[#222224]">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <Avatar key={user.image || "no"} name={user.name} image={user.image} size={16} />
              {editing && (
                <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full text-white text-xs cursor-pointer opacity-0 hover:opacity-100 transition">
                  {saving ? "..." : "Изменить"}
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarSelect} />
                </label>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl font-bold dark:text-white">{user.name || "Аноним"}</h1>
                {!isOwnProfile && session?.user && (
                  <FollowButton userId={userId} initialFollowing={user.isFollowing} />
                )}
                {isOwnProfile && (
                  <button
                    onClick={() => {
                      if (editing) {
                        setUser((prev: any) => ({ ...prev, image: originalImageRef.current }))
                        avatarFileRef.current = null
                      } else {
                        originalImageRef.current = user.image
                      }
                      setEditing(!editing)
                      setName(user.name || "")
                      setBio(user.bio || "")
                    }}
                    className="border border-black/20 px-4 py-1.5 rounded-full text-sm font-medium hover:bg-black/5 dark:border-white/10 dark:text-white dark:hover:bg-[#2c2c2f]"
                  >
                    {editing ? "Отмена" : "Редактировать"}
                  </button>
                )}
              </div>
              <p className="text-gray-400 text-sm">{user.email}</p>
            </div>
          </div>

          {editing && (
            <form onSubmit={handleUpdateProfile} className="mt-4 space-y-3">
              <input
                type="text"
                placeholder="Имя"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-black/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#222224] dark:text-white"
              />
              <textarea
                placeholder="О себе"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                className="w-full border border-black/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 resize-none dark:border-white/10 dark:bg-[#222224] dark:text-white"
              />
              <div className="flex">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-500 text-white px-4 py-1.5 rounded-full text-sm font-medium hover:bg-blue-600 disabled:opacity-50"
                >
                  {saving ? "Сохранение..." : "Сохранить"}
                </button>
              </div>
            </form>
          )}

          {user.bio && !editing && (
            <p className="mt-3 text-sm dark:text-neutral-300">{user.bio}</p>
          )}

          <div className="flex gap-6 mt-3 text-sm">
            <span>
              <strong>{user._count.posts}</strong>{" "}
              <span className="text-gray-400">Посты</span>
            </span>
            <button onClick={() => setFollowListType("followers")} className="hover:underline">
              <strong>{user._count.followers}</strong>{" "}
              <span className="text-gray-400">Подписчики</span>
            </button>
            <button onClick={() => setFollowListType("following")} className="hover:underline">
              <strong>{user._count.following}</strong>{" "}
              <span className="text-gray-400">Подписки</span>
            </button>
          </div>

          <p className="text-xs text-gray-400 mt-2">
            Присоединился {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true, locale: undefined })}
          </p>

          {isOwnProfile && (
            <button
              onClick={handleDeleteAccount}
              className="mt-4 text-sm text-red-500 hover:text-red-600 hover:underline"
            >
              Удалить аккаунт
            </button>
          )}
        </div>

        <div className="mt-3 space-y-3">
          {posts.length === 0 ? (
            <p className="p-8 text-center text-gray-400">Постов пока нет</p>
          ) : (
            posts.map((post: any) => (
              <PostCard key={post.id} post={post} onUpdate={fetchProfile} />
            ))
          )}
        </div>
      </div>

      {followListType && (
        <FollowListModal userId={userId} type={followListType} onClose={() => setFollowListType(null)} />
      )}
    </div>
  )
}
