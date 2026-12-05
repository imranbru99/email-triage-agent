import Link from "next/link";
import { Badge } from "@/components/badge";
import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { requireUser } from "@/lib/auth";
import { DRAFT_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";

export const metadata = { title: "Drafts" };

export default async function DraftsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string }>;
}) {
  const params = await searchParams;
  const user = await requireUser();
  const status = params.status && (DRAFT_STATUSES as readonly string[]).includes(params.status) ? params.status : "";
  const drafts = await prisma.replyDraft.findMany({
    where: { message: { userId: user.id }, ...(status ? { status } : {}) },
    include: { message: true },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <section className="page">
      <PageHeader eyebrow="Replies" title="Drafts" lede="Waiting drafts can be edited and approved from the letter. Approved drafts already have a sent copy." />
      <QueryBanner error={params.error} />
      <div className="filters">
        <Link className={!status ? "chip active" : "chip"} href="/drafts">All</Link>
        {DRAFT_STATUSES.map((item) => (
          <Link key={item} className={status === item ? "chip active" : "chip"} href={`/drafts?status=${item}`}>{item}</Link>
        ))}
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr><th>Letter</th><th>Tone</th><th>Status</th><th>Updated</th></tr>
          </thead>
          <tbody>
            {drafts.map((draft) => (
              <tr key={draft.id}>
                <td><Link className="subject-link" href={`/inbox/${draft.messageId}`}>{draft.message.subject}</Link></td>
                <td><Badge value={draft.tone} kind="normal" /></td>
                <td><Badge value={draft.status} /></td>
                <td>{formatWhen(draft.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {drafts.length === 0 ? <p className="empty">No drafts in this filter.</p> : null}
    </section>
  );
}
