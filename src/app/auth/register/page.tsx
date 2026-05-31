"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Что-то пошло не так")
        setLoading(false)
        return
      }

      await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      router.push("/")
      router.refresh()
    } catch {
      setError("Что-то пошло не так")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm border border-black/10 rounded-xl p-6 bg-white dark:border-white/10 dark:bg-[#222224]">
        <h1 className="text-2xl font-bold mb-6 text-center dark:text-white">Создать аккаунт</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-500 text-sm p-3 rounded-lg dark:bg-red-900/20">{error}</div>
          )}

          <div>
            <input
              type="text"
              placeholder="Имя"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-black/20 rounded-lg px-4 py-3 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#222224] dark:text-white dark:placeholder-neutral-400"
            />
          </div>

          <div>
            <input
              type="email"
              placeholder="Эл. почта"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-black/20 rounded-lg px-4 py-3 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#222224] dark:text-white dark:placeholder-neutral-400"
            />
          </div>

          <div>
            <input
              type="password"
              placeholder="Пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full border border-black/20 rounded-lg px-4 py-3 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#222224] dark:text-white dark:placeholder-neutral-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 text-white rounded-full py-3 font-bold hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? "Создание..." : "Зарегистрироваться"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-4 dark:text-gray-500">
          Уже есть аккаунт?{" "}
          <Link href="/auth/login" className="text-blue-500 hover:underline">
            Войти
          </Link>
        </p>
      </div>
    </div>
  )
}
