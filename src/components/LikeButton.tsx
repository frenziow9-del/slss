"use client"

import { useState } from "react"
import { Heart } from "lucide-react"

export default function LikeButton({
  postId,
  isLiked: initialLiked,
  count: initialCount,
  onUpdate,
}: {
  postId: string
  isLiked: boolean
  count: number
  onUpdate?: () => void
}) {
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [loading, setLoading] = useState(false)

  const handleLike = async () => {
    if (loading) return
    setLoading(true)

    setLiked(!liked)
    setCount(liked ? count - 1 : count + 1)

    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" })
      const data = await res.json()
      setLiked(data.liked)
      setCount(data.liked ? count + 1 : count - 1)
      onUpdate?.()
    } catch {
      setLiked(initialLiked)
      setCount(initialCount)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleLike}
      className={`flex items-center gap-1.5 text-sm transition ${
        liked ? "text-[#f91880]" : "text-gray-400 hover:text-[#f91880] dark:text-white dark:hover:text-[#f91880]"
      }`}
    >
      <Heart
        size={18}
        strokeWidth={1.5}
        fill={liked ? "currentColor" : "none"}
        className={liked ? "animate-pulse" : ""}
      />
      <span className="text-xs">{count}</span>
    </button>
  )
}
