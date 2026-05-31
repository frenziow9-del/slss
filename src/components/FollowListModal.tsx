"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { X } from "lucide-react"
import Avatar from "./Avatar"
import FollowButton from "./FollowButton"

interface FollowListModalProps {
  userId: string
  type: "following" | "followers"
  onClose: () => void
}

export default function FollowListModal({ userId, type, onClose }: FollowListModalProps) {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`/api/users/${userId}/${type}`)
        if (res.ok) setUsers(await res.json())
      } catch {
        // ignore
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [userId, type])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="bg-white dark:bg-[#222224] rounded-2xl w-full max-w-md max-h-[70vh] flex flex-col shadow-xl mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-black/10 dark:border-white/10">
          <h2 className="text-lg font-bold dark:text-white">
            {type === "following" ? "Подписки" : "Подписчики"}
          </h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-2 flex-1">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Загрузка...</div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              {type === "following" ? "Нет подписок" : "Нет подписчиков"}
            </div>
          ) : (
            users.map((u) => (
              <div key={u.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5">
                <Link href={`/profile/${u.id}`} onClick={onClose}>
                  <Avatar name={u.name} image={u.image} />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/profile/${u.id}`}
                    onClick={onClose}
                    className="font-bold text-sm hover:underline truncate block dark:text-white"
                  >
                    {u.name || "Аноним"}
                  </Link>
                </div>
                <FollowButton userId={u.id} initialFollowing={u.isFollowing} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
