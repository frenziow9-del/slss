"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import Avatar from "./Avatar"

export default function Header() {
  const { data: session } = useSession()
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`)
      setQuery("")
    }
  }

  return (
    <header className="border-b border-black/10 bg-white dark:border-white/10 dark:bg-neutral-950 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/">
            <img src="/logo.png" alt="СЛСС" className="h-8 w-auto" />
          </Link>

          {!session?.user && (
            <nav className="flex items-center gap-3">
              <Link
                href="/auth/login"
                className="text-sm font-medium hover:text-blue-500 dark:text-white"
              >
                Войти
              </Link>
              <Link
                href="/auth/register"
                className="bg-blue-500 text-white px-4 py-1.5 rounded-full text-sm font-medium hover:bg-blue-600"
              >
                Регистрация
              </Link>
            </nav>
          )}

          <form onSubmit={handleSearch} className="hidden sm:block">
            <input
              type="text"
              placeholder="Поиск..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-black/5 rounded-full px-4 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-300 w-64 dark:bg-[#222224] dark:text-white dark:placeholder-neutral-400"
            />
          </form>
        </div>

        {session?.user && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2"
            >
              <Avatar name={session.user.name} image={session.user.image} size={8} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-10 bg-white dark:bg-[#222224] border dark:border-white/10 rounded-lg shadow-lg w-48 py-2">
                <Link
                  href={`/profile/${session.user.id}`}
                  className="block px-4 py-2 text-sm hover:bg-black/5 dark:hover:bg-[#2c2c2f] dark:text-white"
                  onClick={() => setMenuOpen(false)}
                >
                  Профиль
                </Link>
                <button
                  onClick={() => { setMenuOpen(false); signOut() }}
                  className="block w-full text-left px-4 py-2 text-sm hover:bg-black/5 dark:hover:bg-[#2c2c2f] text-red-500"
                >
                  Выйти
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
