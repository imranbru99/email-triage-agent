import { AdminShell } from "@/components/admin-shell";
import { ThemeSync } from "@/components/theme-toggle";
import { requireDeskRole } from "@/lib/auth";

export const metadata = {
  title: "Studio",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDeskRole();
  return (
    <>
      <ThemeSync theme={user.theme} />
      <AdminShell name={user.name} role={user.role.name}>
        {children}
      </AdminShell>
    </>
  );
}
