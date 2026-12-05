import { DeskShell } from "@/components/desk-shell";
import { ThemeSync } from "@/components/theme-toggle";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });
  return (
    <>
      <ThemeSync theme={user.theme} />
      <DeskShell
        name={user.name}
        email={user.email}
        role={user.role.name}
        unread={unread}
        showAdmin={user.role.name === "ADMIN" || user.role.name === "STAFF"}
      >
        {children}
      </DeskShell>
    </>
  );
}
