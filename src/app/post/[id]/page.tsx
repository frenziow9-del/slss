"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import PostCard from "@/components/PostCard"
import CommentSection from "@/components/CommentSection"

export default function PostPage() {
  const params = useParams()
  const postId = params.id as string

  const [post, setPost] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const fetchPost = async () => {
    try {
      const res = await fetch(`/api/posts/${postId}`)
      if (res.ok) setPost(await res.json())
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPost()
  }, [postId])

  useEffect(() => {
    fetch(`/api/posts/${postId}/view`, { method: "POST" }).catch(() => {})
  }, [postId])

  if (loading) {
    return <div className="max-w-2xl mx-auto p-8 text-center text-gray-400">Загрузка...</div>
  }

  if (!post) {
    return <div className="max-w-2xl mx-auto p-8 text-center text-gray-400">Пост не найден</div>
  }

  return (
    <div className="max-w-2xl mx-auto py-4 space-y-3">
      <PostCard post={post} onUpdate={fetchPost} />
      <div className="border border-black/10 rounded-2xl p-4 bg-white dark:border-white/10 dark:bg-[#222224]">
        <CommentSection postId={postId} initialComments={post.comments || []} onUpdate={fetchPost} />
      </div>
    </div>
  )
}
