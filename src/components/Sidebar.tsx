"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Avatar from "./Avatar"

interface UserSuggestion {
  id: string
  name: string | null
  image: string | null
  _count: { followers: number }
}

export default function Sidebar() {
  const [suggestions, setSuggestions] = useState<UserSuggestion[]>([])

  useEffect(() => {
    fetch("/api/users/suggestions")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setSuggestions(data)
      })
      .catch(() => {})
  }, [])

  return (
    <div className="bg-white border border-black/10 rounded-2xl p-4 dark:bg-[#222224] dark:border-white/10">
      <h2 className="font-bold text-lg mb-3 dark:text-white">Кого почитать</h2>
      {suggestions.map((user) => (
        <Link
          key={user.id}
          href={`/profile/${user.id}`}
          className="flex items-center gap-3 py-2 hover:bg-black/5 rounded-lg px-2 transition dark:hover:bg-[#2c2c2f]"
        >
          <Avatar name={user.name} image={user.image} />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate dark:text-white">{user.name || "Аноним"}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">{user._count?.followers ?? 0} подписчиков</p>
          </div>
        </Link>
      ))}
    </div>
  )
}
