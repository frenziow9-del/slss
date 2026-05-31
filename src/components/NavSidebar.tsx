"use client"

import Link from "next/link"
import { useSession } from "next-auth/react"
import { usePathname } from "next/navigation"
import { Home, Bell, User, Search } from "lucide-react"

export default function NavSidebar() {
  const { data: session } = useSession()
  const pathname = usePathname()

  if (!session?.user) return null

  const links = [
    { href: "/feed", label: "Главная", icon: Home },
    { href: "/notifications", label: "Уведомления", icon: Bell },
    { href: `/profile/${session.user.id}`, label: "Профиль", icon: User },
    { href: "/search", label: "Поиск", icon: Search },
  ]

  return (
    <nav className="flex flex-col gap-2">
      {links.map((link) => {
        const Icon = link.icon
        const isActive = pathname === link.href
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
              isActive
                ? "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
                : "text-gray-700 hover:bg-black/5 dark:text-white dark:hover:bg-[#2c2c2f]"
            }`}
          >
            <Icon size={20} strokeWidth={1.5} />
            <span>{link.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
