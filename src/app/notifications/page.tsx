"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import NavSidebar from "@/components/NavSidebar"
import Avatar from "@/components/Avatar"

export default function NotificationsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login")
    } else if (status === "authenticated") {
      fetch("/api/notifications")
        .then((r) => r.json())
        .then((data) => {
          setNotifications(data)
          fetch("/api/notifications", { method: "PATCH" })
        })
        .finally(() => setLoading(false))
    }
  }, [status, router])

  if (status === "loading" || loading) {
    return <div className="max-w-2xl mx-auto p-8 text-center text-gray-400">Загрузка...</div>
  }

  const getNotificationText = (notif: any) => {
    const username = notif.fromUser?.name || "Кто-то"
    switch (notif.type) {
      case "like":
        return `${username} оценил(а) ваш пост`
      case "comment":
        return `${username} прокомментировал(а) ваш пост`
      case "follow":
        return `${username} подписался(ась) на вас`
      default:
        return `${username} взаимодействовал(а) с вашим постом`
    }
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
          <h1 className="text-xl font-bold p-4 border-b border-black/10 dark:border-white/10 dark:text-white">Уведомления</h1>

          {notifications.length === 0 ? (
            <p className="p-8 text-center text-gray-400">Уведомлений пока нет</p>
          ) : (
            notifications.map((notif: any) => (
              <div
                key={notif.id}
                className={`p-4 border-b border-black/10 flex items-center gap-3 last:border-b-0 dark:border-white/10 ${
                  notif.read ? "" : "bg-blue-50 dark:bg-blue-950/50"
                }`}
              >
                <Avatar name={notif.fromUser?.name} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm dark:text-neutral-200">
                    {notif.type === "follow" ? (
                      <Link href={`/profile/${notif.fromUserId}`} className="hover:underline">
                        {getNotificationText(notif)}
                      </Link>
                    ) : (
                      <Link href={`/post/${notif.postId}`} className="hover:underline">
                        {getNotificationText(notif)}
                      </Link>
                    )}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
