"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError("Неверный email или пароль")
      setLoading(false)
    } else {
      router.push("/")
      router.refresh()
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm border border-black/10 rounded-xl p-6 bg-white dark:border-white/10 dark:bg-[#222224]">
        <h1 className="text-2xl font-bold mb-6 text-center dark:text-white">Войти в СЛСС</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-500 text-sm p-3 rounded-lg dark:bg-red-900/20">{error}</div>
          )}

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
              className="w-full border border-black/20 rounded-lg px-4 py-3 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#222224] dark:text-white dark:placeholder-neutral-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 text-white rounded-full py-3 font-bold hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? "Вход..." : "Войти"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-4 dark:text-gray-500">
          Нет аккаунта?{" "}
          <Link href="/auth/register" className="text-blue-500 hover:underline">
            Зарегистрироваться
          </Link>
        </p>
      </div>
    </div>
  )
}
