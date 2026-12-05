"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "./logout-button";
import { Mark } from "./mark";
import { ThemeToggle } from "./theme-toggle";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/inbox", label: "Inbox" },
  { href: "/drafts", label: "Drafts" },
  { href: "/notifications", label: "Notices" },
  { href: "/settings", label: "Settings" },
];

export function DeskShell({
  name,
  email,
  role,
  unread,
  showAdmin,
  children,
}: {
  name: string;
  email: string;
  role: string;
  unread: number;
  showAdmin: boolean;
  children: React.ReactNode;
}) {
  const path = usePathname();
  return (
    <div className="desk">
      <aside className="desk-side">
        <Link href="/" className="brand">
          <Mark size={32} />
          <span>Lumen Desk</span>
        </Link>
        <nav aria-label="Desk">
          {LINKS.map((link) => {
            const active = path === link.href || path.startsWith(`${link.href}/`);
            return (
              <Link key={link.href} href={link.href} className={active ? "nav-link active" : "nav-link"}>
                {link.label}
                {link.href === "/notifications" && unread > 0 ? ` (${unread})` : ""}
              </Link>
            );
          })}
          {showAdmin ? (
            <Link href="/admin" className={path.startsWith("/admin") ? "nav-link active" : "nav-link"}>
              Admin
            </Link>
          ) : null}
        </nav>
        <div className="who">
          <strong>{name}</strong>
          <span className="muted">{role} · {email}</span>
          <div className="form-row" style={{ marginTop: "0.6rem" }}>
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
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
        <div id="content">{children}</div>
      </div>
    </div>
  );
}
