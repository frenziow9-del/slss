"use client"

import { useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { formatDistanceToNow } from "date-fns"
import { MessageCircle, Eye, Repeat, Trash2 } from "lucide-react"
import LikeButton from "./LikeButton"
import Avatar from "./Avatar"

interface PostCardProps {
  post: {
    id: string
    content: string
    image: string | null
    views: number
    createdAt: string
    isLiked: boolean
    author: {
      id: string
      name: string | null
      image: string | null
    }
    _count: {
      likes: number
      comments: number
    }
  }
  onUpdate?: () => void
}

function isVideo(url: string) {
  return /\.(mp4|webm|mov)$/i.test(url)
}

export default function PostCard({ post, onUpdate }: PostCardProps) {
  const { data: session } = useSession()
  const [deleting, setDeleting] = useState(false)
  const isAuthor = session?.user?.id === post.author.id

  const handleDelete = async () => {
    if (!confirm("Удалить пост?")) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" })
      if (res.ok) onUpdate?.()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="border border-black/10 rounded-2xl p-4 hover:bg-black/5 transition bg-white dark:border-white/10 dark:bg-[#222224] dark:hover:bg-[#2c2c2f]">
      <div className="flex gap-3">
        <Link href={`/profile/${post.author.id}`}>
          <Avatar name={post.author.name} image={post.author.image} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-sm">
            <Link
              href={`/profile/${post.author.id}`}
              className="font-bold hover:underline truncate dark:text-white"
            >
              {post.author.name || "Аноним"}
            </Link>
            <span className="text-gray-400 dark:text-gray-500">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </span>
            {isAuthor && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="ml-auto p-1 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-500/10 dark:hover:text-red-400"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>

          <Link href={`/post/${post.id}`}>
            <p className="mt-1 text-[15px] leading-normal whitespace-pre-wrap break-words dark:text-neutral-200">
              {post.content}
            </p>

            {post.image && (
              <div className="mt-3 rounded-xl overflow-hidden border border-black/10 dark:border-white/10">
                {isVideo(post.image) ? (
                  <video src={post.image} controls className="w-full max-h-96 object-cover" />
                ) : (
                  <img src={post.image} alt="Post media" className="w-full max-h-96 object-cover" />
                )}
              </div>
            )}
          </Link>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-6">
          <LikeButton postId={post.id} isLiked={post.isLiked} count={post._count.likes} onUpdate={onUpdate} />

          <Link
            href={`/post/${post.id}`}
            className="flex items-center gap-1.5 text-gray-400 hover:text-blue-500 text-sm dark:text-white dark:hover:text-blue-400"
          >
            <MessageCircle size={18} strokeWidth={1.5} />
            <span className="text-xs">{post._count.comments}</span>
          </Link>

          <div className="flex items-center gap-1.5 text-gray-400 text-sm dark:text-white hover:text-[#00ba7c] dark:hover:text-[#00ba7c]">
            <Repeat size={18} strokeWidth={1.5} />
            <span className="text-xs">0</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-gray-400 text-sm dark:text-white">
          <Eye size={18} strokeWidth={1.5} />
          <span className="text-xs">{post.views}</span>
        </div>
      </div>
    </div>
  )
}
