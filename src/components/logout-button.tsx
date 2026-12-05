"use client";

import { logout } from "@/server/auth-actions";

export function LogoutButton() {
  return (
    <form action={logout}>
      <button className="btn btn-ghost" type="submit">
        Sign out
      </button>
    </form>
  );
}
