import { PrismaClient } from "@prisma/client"
import { PrismaLibSql } from "@prisma/adapter-libsql"
import { createClient } from "@libsql/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: process.env.TURSO_DATABASE_URL
      ? new PrismaLibSql(
          createClient({
            url: process.env.TURSO_DATABASE_URL,
            authToken: process.env.TURSO_AUTH_TOKEN,
          })
        )
      : null,
  })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

export default prisma
