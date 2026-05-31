"use client"

import { useState, useRef } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { Image, X } from "lucide-react"
import Avatar from "./Avatar"

interface Comment {
  id: string
  content: string
  image?: string | null
  createdAt: string
  user: {
    id: string
    name: string | null
    image: string | null
  }
}

function isVideo(url: string) {
  return /\.(mp4|webm|mov)$/i.test(url)
}

export default function CommentSection({
  postId,
  initialComments,
  onUpdate,
}: {
  postId: string
  initialComments: Comment[]
  onUpdate?: () => void
}) {
  const { data: session } = useSession()
  const [comments, setComments] = useState(initialComments)
  const [content, setContent] = useState("")
  const [mediaUrl, setMediaUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const imageRef = useRef<HTMLInputElement>(null)

  const uploadMedia = async (file: File) => {
    setUploadingMedia(true)
    try {
      const form = new FormData()
      form.append("media", file)
      const res = await fetch("/api/posts/upload-media", { method: "POST", body: form })
      const data = await res.json()
      if (data.url) setMediaUrl(data.url)
    } finally {
      setUploadingMedia(false)
    }
  }

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) uploadMedia(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if ((!content.trim() && !mediaUrl) || loading) return

    setLoading(true)
    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, image: mediaUrl }),
      })

      if (res.ok) {
        const comment = await res.json()
        setComments((prev) => [...prev, comment])
        setContent("")
        setMediaUrl(null)
        if (imageRef.current) imageRef.current.value = ""
        onUpdate?.()
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-4">
      {session?.user && (
        <form onSubmit={handleSubmit} className="flex gap-3 mb-4">
          <Avatar name={session.user.name} image={session.user.image} size={8} />
          <div className="flex-1">
            <div className="flex gap-2 items-start">
              <input
                type="text"
                placeholder="Напишите ответ..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={280}
                className="flex-1 border-b border-black/10 pb-1 outline-none focus:border-blue-500 text-sm dark:border-white/10 dark:bg-transparent dark:text-white dark:placeholder-neutral-500"
              />
              <input ref={imageRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleImage} />
              <button
                type="button"
                onClick={() => imageRef.current?.click()}
                disabled={uploadingMedia}
                className="p-1.5 text-gray-400 hover:text-blue-500 rounded-full dark:hover:text-blue-400"
              >
                <Image size={18} />
              </button>
              <button
                type="submit"
                disabled={(!content.trim() && !mediaUrl) || loading || uploadingMedia}
                className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium hover:bg-blue-600 disabled:opacity-50 shrink-0"
              >
                {loading ? "..." : "Ответить"}
              </button>
            </div>
            {mediaUrl && (
              <div className="relative mt-2 inline-block">
                {isVideo(mediaUrl) ? (
                  <video src={mediaUrl} controls className="h-24 rounded-lg" />
                ) : (
                  <img src={mediaUrl} alt="" className="h-24 rounded-lg object-cover" />
                )}
                <button
                  type="button"
                  onClick={() => setMediaUrl(null)}
                  className="absolute -top-1.5 -right-1.5 bg-black/60 text-white rounded-full p-0.5"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        </form>
      )}

      {comments.length === 0 ? (
        <p className="text-gray-400 text-sm py-4 text-center dark:text-gray-500">Комментариев пока нет</p>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-2">
              <Link href={`/profile/${comment.user.id}`}>
                <Avatar name={comment.user.name} image={comment.user.image} size={8} />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-sm">
                  <Link
                    href={`/profile/${comment.user.id}`}
                    className="font-bold hover:underline dark:text-white"
                  >
                    {comment.user.name || "Аноним"}
                  </Link>
                  <span className="text-gray-400 text-xs dark:text-gray-500">
                    {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-sm dark:text-neutral-200">{comment.content}</p>
                {comment.image && (
                  <div className="mt-1 rounded-lg overflow-hidden border border-black/10 dark:border-white/10 max-w-xs">
                    {isVideo(comment.image) ? (
                      <video src={comment.image} controls className="w-full max-h-48 object-cover" />
                    ) : (
                      <img src={comment.image} alt="" className="w-full max-h-48 object-cover" />
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
