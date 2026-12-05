import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { FolderOptions, LabelOptions, PriorityOptions } from "@/components/choice-options";
import { PageHeader } from "@/components/page-header";
import { prisma } from "@/lib/prisma";
import { saveMessage } from "@/server/admin-actions";

export const metadata = { title: "Edit message" };

export default async function AdminMessageEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const message = await prisma.mailMessage.findUnique({ where: { id }, include: { user: true } });
  if (!message) notFound();
  return (
    <section className="page">
      <PageHeader eyebrow={message.user.email} title={message.subject} lede="Saving here changes the stored letter. It does not re-run rules unless someone asks." />
      <ActionForm action={saveMessage} submitLabel="Save letter" className="form-grid card">
        <input type="hidden" name="id" value={message.id} />
        <Field label="Sender name" name="fromName" required defaultValue={message.fromName} />
        <Field label="Sender email" name="fromEmail" type="email" required defaultValue={message.fromEmail} />
        <Field label="Subject" name="subject" required defaultValue={message.subject} />
        <Field label="Body" name="body" as="textarea" required defaultValue={message.body} rows={12} />
        <Field label="Folder" name="folder" as="select" defaultValue={message.folder}><FolderOptions /></Field>
        <Field label="Label" name="label" as="select" defaultValue={message.label}><LabelOptions /></Field>
        <Field label="Priority" name="priority" as="select" defaultValue={message.priority}><PriorityOptions /></Field>
      </ActionForm>
    </section>
  );
}
