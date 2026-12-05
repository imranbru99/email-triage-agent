import Link from "next/link";
import { Badge } from "@/components/badge";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { hasPermission, requireDeskRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { deleteDraftAdmin } from "@/server/admin-actions";

export const metadata = { title: "Drafts" };

export default async function AdminDraftsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const actor = await requireDeskRole();
  const canWrite = hasPermission(actor, "drafts.write");
  const drafts = await prisma.replyDraft.findMany({
    include: { message: { include: { user: true } } },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
  return (
    <section className="page">
      <PageHeader eyebrow="Replies" title="Drafts" lede="Edit tone, status, and body. Approving from the user desk is what files the sent copy." />
      <QueryBanner error={params.error} />
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Letter</th><th>Owner</th><th>State</th><th>Updated</th><th></th></tr></thead>
          <tbody>
            {drafts.map((draft) => (
              <tr key={draft.id}>
                <td><Link className="subject-link" href={`/admin/drafts/${draft.id}`}>{draft.message.subject}</Link></td>
                <td>{draft.message.user.email}</td>
                <td><Badge value={draft.status} /> <Badge value={draft.tone} kind="normal" /></td>
                <td>{formatWhen(draft.updatedAt)}</td>
                <td>{canWrite ? <ConfirmSubmit action={deleteDraftAdmin} fields={{ id: draft.id }} label="Delete" confirm="Delete this draft?" /> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
