import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { prisma } from "@/lib/prisma";
import { sendContact } from "@/server/public-actions";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to the Lumen Desk team. The note is stored and the admins are notified.",
};

export default async function ContactPage() {
  const support = await prisma.setting.findUnique({ where: { key: "supportEmail" } });
  return (
    <article className="wrap-narrow page">
      <p className="eyebrow">Contact</p>
      <h1>Send a note to the desk.</h1>
      <p className="lede">
        Messages are stored in the database and a notice is sent to every admin. You can also write {support?.value || "hello@mailagent.test"}.
      </p>
      <ActionForm action={sendContact} submitLabel="Send the note" className="form-grid card">
        <Field label="Name" name="name" required autoComplete="name" />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Subject" name="subject" required />
        <Field label="Message" name="message" as="textarea" required rows={7} />
      </ActionForm>
    </article>
  );
}
