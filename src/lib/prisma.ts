import { PrismaClient } from "@prisma/client";
import { resolveDatabaseUrl } from "./database-url";

const url = resolveDatabaseUrl();
process.env.DATABASE_URL = url;

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: { db: { url } },
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
