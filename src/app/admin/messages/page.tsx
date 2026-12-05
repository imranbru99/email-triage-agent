import Link from "next/link";
import { Badge } from "@/components/badge";
import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { hasPermission, requireDeskRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { deleteMessage } from "@/server/admin-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";

export const metadata = { title: "Messages" };

export default async function AdminMessagesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const actor = await requireDeskRole();
  const canDelete = hasPermission(actor, "messages.delete");
  const messages = await prisma.mailMessage.findMany({
    include: { user: { select: { email: true } } },
    orderBy: { receivedAt: "desc" },
    take: 100,
  });
  return (
    <section className="page">
      <PageHeader eyebrow="Mail" title="Messages" lede="Every letter on every desk. Edit label, folder, and body from the row." actions={<Link className="btn btn-ghost" href="/admin/export">CSV export</Link>} />
      <QueryBanner error={params.error} />
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr><th>Letter</th><th>Owner</th><th>Pile</th><th>When</th><th></th></tr>
          </thead>
          <tbody>
            {messages.map((message) => (
              <tr key={message.id}>
                <td>
                  <Link className="subject-link" href={`/admin/messages/${message.id}`}>{message.subject}</Link>
                  <div className="hint">{message.fromName}</div>
                </td>
                <td>{message.user.email}</td>
                <td>
                  <div className="form-row">
                    <Badge value={message.folder} kind="normal" />
                    <Badge value={message.label} />
                    <Badge value={message.priority} />
                  </div>
                </td>
                <td>{formatWhen(message.receivedAt)}</td>
                <td>
                  {canDelete ? (
                    <ConfirmSubmit action={deleteMessage} fields={{ id: message.id }} label="Delete" confirm="Delete this letter and its drafts?" />
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
