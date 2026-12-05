import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { login } from "@/server/auth-actions";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Lumen Desk inbox.",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const next = params.next && params.next.startsWith("/") ? params.next : "/dashboard";
  return (
    <article className="wrap-narrow page">
      <p className="eyebrow">Sign in</p>
      <h1>Open your desk.</h1>
      <ActionForm action={login} submitLabel="Sign in" className="form-grid card">
        <input type="hidden" name="next" value={next} />
        <Field label="Email" name="email" type="email" required autoComplete="username" />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" />
      </ActionForm>
      <aside className="card" style={{ marginTop: "1rem" }}>
        <h2>Seeded local accounts</h2>
        <ul>
          <li>admin@mailagent.test / Admin12345!</li>
          <li>staff@mailagent.test / Staff12345!</li>
          <li>user@mailagent.test / User12345!</li>
        </ul>
        <p>Change these before any public deploy. New accounts register as users.</p>
      </aside>
      <p>Need a desk? <Link href="/register">Create an account</Link></p>
    </article>
  );
}
