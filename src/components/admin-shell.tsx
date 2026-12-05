"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "./logout-button";
import { Mark } from "./mark";
import { ThemeToggle } from "./theme-toggle";

const GROUPS = [
  {
    label: "Mail",
    links: [
      { href: "/admin", label: "Overview" },
      { href: "/admin/messages", label: "Messages" },
      { href: "/admin/rules", label: "Rules" },
      { href: "/admin/drafts", label: "Drafts" },
    ],
  },
  {
    label: "People",
    links: [
      { href: "/admin/users", label: "Users" },
      { href: "/admin/roles", label: "Roles" },
      { href: "/admin/audit", label: "Audit" },
      { href: "/admin/notifications", label: "Notices" },
      { href: "/admin/contacts", label: "Contacts" },
    ],
  },
  {
    label: "Studio",
    links: [
      { href: "/admin/blog", label: "Journal" },
      { href: "/admin/testimonials", label: "Stories" },
      { href: "/admin/pricing", label: "Pricing" },
      { href: "/admin/media", label: "Media" },
      { href: "/admin/settings", label: "Settings" },
      { href: "/admin/jobs", label: "Jobs" },
      { href: "/admin/export", label: "Export" },
    ],
  },
];

export function AdminShell({
  name,
  role,
  children,
}: {
  name: string;
  role: string;
  children: React.ReactNode;
}) {
  const path = usePathname();
  return (
    <div className="desk">
      <aside className="desk-side">
        <Link href="/admin" className="brand">
          <Mark size={32} />
          <span>Studio</span>
        </Link>
        <nav aria-label="Admin">
          {GROUPS.map((group) => (
            <div key={group.label}>
              <p className="side-label">{group.label}</p>
              {group.links.map((link) => {
                const active = link.href === "/admin" ? path === "/admin" : path === link.href || path.startsWith(`${link.href}/`);
                return (
                  <Link key={link.href} href={link.href} className={active ? "nav-link active" : "nav-link"}>
                    {link.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="who">
          <strong>{name}</strong>
          <span className="muted">{role}</span>
          <div className="form-row" style={{ marginTop: "0.6rem" }}>
            <Link href="/dashboard" className="btn btn-ghost">
              Desk
            </Link>
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
      </aside>
      <div className="desk-main">
        <a className="skip" href="#content">Skip to content</a>
        <div className="desk-toolbar">
          <strong>{name}</strong>
          <div className="form-row">
            <Link href="/dashboard" className="btn btn-ghost">Desk</Link>
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
        <div id="content">{children}</div>
      </div>
    </div>
  );
}
