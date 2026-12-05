"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Mark } from "./mark";
import { ThemeToggle } from "./theme-toggle";

const LINKS = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Journal" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function NavLinks({ signedIn, onNavigate }: { signedIn: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <>
      {LINKS.map((link) => {
        const active = path === link.href || path.startsWith(`${link.href}/`);
        return (
          <Link key={link.href} href={link.href} className={active ? "nav-link active" : "nav-link"} onClick={onNavigate}>
            {link.label}
          </Link>
        );
      })}
      {signedIn ? (
        <Link href="/dashboard" className="btn btn-primary" onClick={onNavigate}>
          Open desk
        </Link>
      ) : (
        <>
          <Link href="/login" className="nav-link" onClick={onNavigate}>
            Sign in
          </Link>
          <Link href="/register" className="btn btn-primary" onClick={onNavigate}>
            Create account
          </Link>
        </>
      )}
    </>
  );
}

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
  }, [path]);

  return (
    <header className="site-header">
      <Link href="/" className="brand">
        <Mark />
        <span>
          Lumen Desk
          <small>Email triage and draft reply</small>
        </span>
      </Link>
      <nav className="desktop-nav" aria-label="Primary">
        <NavLinks signedIn={signedIn} />
        <ThemeToggle />
      </nav>
      <div className="mobile-nav">
        <button type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((value) => !value)}>
          Menu
        </button>
        {open ? (
          <div id="mobile-menu" className="mobile-panel">
            <NavLinks signedIn={signedIn} onNavigate={() => setOpen(false)} />
            <ThemeToggle />
          </div>
        ) : null}
      </div>
    </header>
  );
}
