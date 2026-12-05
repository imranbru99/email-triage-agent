import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { register } from "@/server/auth-actions";

export const metadata: Metadata = {
  title: "Create account",
  description: "Register a Lumen Desk user account and start pasting mail.",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <article className="wrap-narrow page">
      <p className="eyebrow">Register</p>
      <h1>Start a user desk.</h1>
      <p className="lede">Registration creates a user. Admins assign staff and admin roles from the studio.</p>
      <ActionForm action={register} submitLabel="Create account" className="form-grid card">
        <Field label="Name" name="name" required autoComplete="name" hint="This name is used on draft sign-offs." />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Password" name="password" type="password" required autoComplete="new-password" hint="At least 8 characters." />
      </ActionForm>
      <p>Already have a desk? <Link href="/login">Sign in</Link></p>
    </article>
  );
}
