"use client"

import { useState, useRef } from "react"
import { useSession } from "next-auth/react"
import { Image, Video, Paintbrush, X } from "lucide-react"
import Avatar from "./Avatar"
import DrawingCanvas from "./DrawingCanvas"

export default function CreatePost({ onCreated }: { onCreated: () => void }) {
  const { data: session } = useSession()
  const [content, setContent] = useState("")
  const [mediaUrl, setMediaUrl] = useState<string | null>(null)
  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [showDrawing, setShowDrawing] = useState(false)
  const imageRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLInputElement>(null)

  if (!session?.user) return null

  const uploadFile = async (file: File, type: "image" | "video") => {
    setUploadingMedia(true)
    try {
      const form = new FormData()
      form.append("media", file)
      const res = await fetch("/api/posts/upload-media", { method: "POST", body: form })
      const data = await res.json()
      if (data.url) {
        setMediaUrl(data.url)
        setMediaType(type)
      }
    } finally {
      setUploadingMedia(false)
    }
  }

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) uploadFile(file, "image")
  }

  const handleVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) uploadFile(file, "video")
  }

  const handleDrawingSave = (url: string) => {
    setMediaUrl(url)
    setMediaType("image")
    setShowDrawing(false)
  }

  const removeMedia = () => {
    setMediaUrl(null)
    setMediaType(null)
    if (imageRef.current) imageRef.current.value = ""
    if (videoRef.current) videoRef.current.value = ""
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if ((!content.trim() && !mediaUrl) || loading) return

    setLoading(true)
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, image: mediaUrl }),
      })

      if (res.ok) {
        setContent("")
        removeMedia()
        onCreated()
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="border border-black/10 rounded-2xl p-4 mb-4 bg-white dark:border-white/10 dark:bg-[#222224]">
        <div className="flex gap-3">
          <Avatar name={session.user.name} image={session.user.image} />
          <div className="flex-1">
            <textarea
              placeholder="Что происходит?!"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              maxLength={280}
              className="w-full resize-none outline-none text-lg placeholder-gray-400 dark:bg-[#222224] dark:text-white dark:placeholder-neutral-500"
            />

            {mediaUrl && (
              <div className="relative mt-2">
                {mediaType === "video" ? (
                  <video src={mediaUrl} controls className="max-h-64 rounded-xl w-full object-cover" />
                ) : (
                  <img src={mediaUrl} alt="Media" className="max-h-64 rounded-xl w-full object-cover" />
                )}
                <button
                  type="button"
                  onClick={removeMedia}
                  className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {uploadingMedia && (
              <div className="mt-2 text-sm text-gray-400 dark:text-gray-500">Загрузка медиа...</div>
            )}

            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-1">
                <input
                  ref={imageRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImage}
                />
                <button
                  type="button"
                  onClick={() => imageRef.current?.click()}
                  disabled={uploadingMedia}
                  className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-full dark:text-gray-500 dark:hover:text-blue-400"
                >
                  <Image size={20} />
                </button>

                <input
                  ref={videoRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={handleVideo}
                />
                <button
                  type="button"
                  onClick={() => videoRef.current?.click()}
                  disabled={uploadingMedia}
                  className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-full dark:text-gray-500 dark:hover:text-blue-400"
                >
                  <Video size={20} />
                </button>

                <button
                  type="button"
                  onClick={() => setShowDrawing(true)}
                  disabled={uploadingMedia}
                  className="p-2 text-gray-400 hover:text-pink-500 hover:bg-pink-500/10 rounded-full dark:text-gray-500 dark:hover:text-pink-400"
                >
                  <Paintbrush size={20} />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-400 dark:text-gray-500">{content.length}/280</span>
                <button
                  type="submit"
                  disabled={(!content.trim() && !mediaUrl) || loading || uploadingMedia}
                  className="bg-blue-500 text-white px-5 py-2 rounded-full font-medium text-sm hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-white dark:text-blue-500 dark:hover:bg-black/5"
                >
                  {loading ? "Отправка..." : "Опубликовать"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>

      {showDrawing && (
        <DrawingCanvas onSave={handleDrawingSave} onClose={() => setShowDrawing(false)} />
      )}
    </>
  )
}
