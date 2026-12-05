import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { createNotificationAdmin, deleteNotification } from "@/server/admin-actions";

export const metadata = { title: "Notices" };

export default async function AdminNotificationsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const [notes, users] = await Promise.all([
    prisma.notification.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 80 }),
    prisma.user.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <section className="page">
      <PageHeader eyebrow="People" title="Notices" lede="A notice shows on that person’s desk under Notices." />
      <QueryBanner error={params.error} />
      <ActionForm action={createNotificationAdmin} submitLabel="Send notice" className="form-grid card">
        <Field label="Person" name="userId" as="select" required defaultValue={users[0]?.id}>
          {users.map((user) => (
            <option key={user.id} value={user.id}>{user.name} · {user.email}</option>
          ))}
        </Field>
        <Field label="Title" name="title" required />
        <Field label="Body" name="body" as="textarea" required rows={4} />
      </ActionForm>
      <div className="table-wrap" style={{ marginTop: "1rem" }}>
        <table className="data">
          <thead><tr><th>Notice</th><th>Person</th><th>State</th><th></th></tr></thead>
          <tbody>
            {notes.map((note) => (
              <tr key={note.id}>
                <td><strong>{note.title}</strong><div className="hint">{note.body}</div></td>
                <td>{note.user.email}</td>
                <td>{note.read ? "Read" : "New"} · {formatWhen(note.createdAt)}</td>
                <td><ConfirmSubmit action={deleteNotification} fields={{ id: note.id }} label="Delete" confirm="Delete this notice?" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
