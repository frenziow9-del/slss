"use client"

import { useState } from "react"

export default function FollowButton({
  userId,
  initialFollowing,
}: {
  userId: string
  initialFollowing: boolean
}) {
  const [following, setFollowing] = useState(initialFollowing)
  const [loading, setLoading] = useState(false)

  const handleFollow = async () => {
    if (loading) return
    setLoading(true)

    try {
      const res = await fetch("/api/users/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })
      const data = await res.json()
      setFollowing(data.following)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleFollow}
      disabled={loading}
      className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
        following
          ? "border-black/20 text-gray-700 hover:bg-red-50 hover:text-red-500 hover:border-red-300 dark:border-white/10 dark:text-white dark:hover:bg-red-900/20"
          : "bg-blue-500 text-white border-blue-500 hover:bg-blue-600"
      }`}
    >
      {loading ? "..." : following ? "Отписаться" : "Подписаться"}
    </button>
  )
}
