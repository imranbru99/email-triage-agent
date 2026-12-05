import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { markAllNotificationsRead, markNotificationRead } from "@/server/auth-actions";

export const metadata = { title: "Notices" };

export default async function NotificationsPage() {
  const user = await requireUser();
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <section className="page">
      <PageHeader
        eyebrow="Desk"
        title="Notices"
        lede="Urgent triage, sent replies, and studio messages land here."
        actions={
          <form action={markAllNotificationsRead}>
            <button className="btn btn-ghost" type="submit">Mark all read</button>
          </form>
        }
      />
      {notes.length === 0 ? <p className="empty">No notices yet.</p> : null}
      <div className="form-grid">
        {notes.map((note) => (
          <article className="card" key={note.id}>
            <div className="letter-top">
              <strong>{note.title}</strong>
              <span className="hint">{note.read ? "Read" : "New"} · {formatWhen(note.createdAt)}</span>
            </div>
            <p>{note.body}</p>
            {note.read ? null : (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={note.id} />
                <button className="btn btn-ghost" type="submit">Mark read</button>
              </form>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
