import { ConfirmSubmit } from "@/components/confirm-submit";
import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { deleteContact } from "@/server/admin-actions";

export const metadata = { title: "Contacts" };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const notes = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <section className="page">
      <PageHeader eyebrow="Public" title="Contact notes" lede="Submitted from the public contact form and kept until you delete them." />
      <QueryBanner error={params.error} />
      {notes.length === 0 ? <p className="empty">No contact notes yet.</p> : null}
      <div className="form-grid">
        {notes.map((note) => (
          <article className="card" key={note.id}>
            <div className="letter-top">
              <strong>{note.subject}</strong>
              <span className="hint">{formatWhen(note.createdAt)}</span>
            </div>
            <p>{note.name} · {note.email}</p>
            <p className="letter-body">{note.message}</p>
            <ConfirmSubmit action={deleteContact} fields={{ id: note.id }} label="Delete" confirm="Delete this contact note?" />
          </article>
        ))}
      </div>
    </section>
  );
}
