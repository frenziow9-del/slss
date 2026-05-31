"use client"

import { useState, useEffect } from "react"

const sizeMap: Record<number, { container: string; text: string }> = {
  8: { container: "w-8 h-8", text: "text-xs" },
  10: { container: "w-10 h-10", text: "text-sm" },
  16: { container: "w-16 h-16", text: "text-2xl" },
}

export default function Avatar({
  name,
  image,
  size = 10,
}: {
  name?: string | null
  image?: string | null
  size?: number
}) {
  const [error, setError] = useState(false)

  useEffect(() => {
    setError(false)
  }, [image])

  const initial = name?.[0]?.toUpperCase() || "U"
  const cls = sizeMap[size] || sizeMap[10]

  if (image && !error) {
    return (
      <img
        src={image}
        alt={name || "Avatar"}
        onError={() => setError(true)}
        className={`${cls.container} rounded-full object-cover shrink-0`}
      />
    )
  }

  return (
    <div
      className={`${cls.container} bg-blue-500 rounded-full flex items-center justify-center text-white font-bold shrink-0 ${cls.text}`}
    >
      {initial}
    </div>
  )
}
