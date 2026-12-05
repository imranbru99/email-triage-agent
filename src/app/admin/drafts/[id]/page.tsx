import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { DraftStatusOptions, ToneOptions } from "@/components/choice-options";
import { PageHeader } from "@/components/page-header";
import { prisma } from "@/lib/prisma";
import { saveDraftAdmin } from "@/server/admin-actions";

export const metadata = { title: "Edit draft" };

export default async function AdminDraftEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const draft = await prisma.replyDraft.findUnique({ where: { id }, include: { message: true } });
  if (!draft) notFound();
  return (
    <section className="page">
      <PageHeader eyebrow={draft.message.subject} title="Edit draft" lede="Changing status here does not create a sent copy. Use Approve on the user desk for that." />
      <ActionForm action={saveDraftAdmin} submitLabel="Save draft" className="form-grid card">
        <input type="hidden" name="id" value={draft.id} />
        <Field label="Body" name="body" as="textarea" required defaultValue={draft.body} rows={12} />
        <Field label="Tone" name="tone" as="select" defaultValue={draft.tone}><ToneOptions /></Field>
        <Field label="Status" name="status" as="select" defaultValue={draft.status}><DraftStatusOptions /></Field>
      </ActionForm>
    </section>
  );
}
