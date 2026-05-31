import type { Metadata } from "next"
import "./globals.css"
import SessionProvider from "@/components/SessionProvider"
import Header from "@/components/Header"

export const metadata: Metadata = {
  title: "СЛСС — Социальная сеть",
  description: "Twitter-подобная социальная сеть",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-neutral-100 text-black dark:bg-[#151518] dark:text-[#f5f5f5]">
        <SessionProvider>
          <Header />
          <main className="flex-1">{children}</main>
        </SessionProvider>
      </body>
    </html>
  )
}
