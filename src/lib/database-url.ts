import path from "path";

/** Prisma CLI resolves file:./dev.db from the prisma directory. The client must open that same file. */
export function resolveDatabaseUrl() {
  const raw = process.env.DATABASE_URL?.trim() || "file:./dev.db";
  if (raw.startsWith("file:./") || raw.startsWith("file:../")) {
    const relative = raw.slice("file:".length);
    const absolute = path.resolve(process.cwd(), "prisma", relative).replace(/\\/g, "/");
    return `file:${absolute}`;
  }
  return raw;
}
