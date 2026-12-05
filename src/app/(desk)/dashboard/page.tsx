import Link from "next/link";
import { Badge } from "@/components/badge";
import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const params = await searchParams;
  const user = await requireUser();
  const [inbox, unopened, urgent, waiting, recent, drafts] = await Promise.all([
    prisma.mailMessage.count({ where: { userId: user.id, folder: "inbox" } }),
    prisma.mailMessage.count({ where: { userId: user.id, folder: "inbox", readAt: null } }),
    prisma.mailMessage.count({
      where: { userId: user.id, folder: "inbox", OR: [{ priority: "urgent" }, { label: "urgent" }] },
    }),
    prisma.replyDraft.count({ where: { status: "draft", message: { userId: user.id } } }),
    prisma.mailMessage.findMany({
      where: { userId: user.id, folder: "inbox" },
      orderBy: { receivedAt: "desc" },
      take: 5,
    }),
    prisma.replyDraft.findMany({
      where: { status: "draft", message: { userId: user.id } },
      include: { message: true },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
  ]);
  const first = user.name.split(" ")[0];

  return (
    <section className="page">
      <PageHeader
        eyebrow="Desk"
        title={`Hello, ${first}`}
        lede="Inbox is the unread pile. Urgent is what the rules marked for today. Drafts waiting still need a yes."
        actions={<Link className="btn btn-primary" href="/inbox/new">Paste a letter</Link>}
      />
      <QueryBanner notice={params.notice} />
      <div className="grid-3">
        <article className="stat">
          <p className="kicker">Inbox</p>
          <p className="stat-value">{inbox}</p>
          <p className="hint">{unopened} not opened yet</p>
        </article>
        <article className="stat">
          <p className="kicker">Urgent</p>
          <p className="stat-value">{urgent}</p>
          <p className="hint">In the inbox, by label or priority</p>
        </article>
        <article className="stat">
          <p className="kicker">Drafts waiting</p>
          <p className="stat-value">{waiting}</p>
          <p className="hint">Status is still draft</p>
        </article>
      </div>
      <div className="grid-2" style={{ marginTop: "1rem" }}>
        <article className="card">
          <h2>Latest on the desk</h2>
          {recent.length === 0 ? <p className="empty">The inbox is clear.</p> : null}
          <ul>
            {recent.map((message) => (
              <li key={message.id}>
                <Link className="subject-link" href={`/inbox/${message.id}`}>{message.subject}</Link>
                <div className="form-row">
                  <span>{message.fromName}</span>
                  <Badge value={message.label} />
                  <Badge value={message.priority} kind={message.priority} />
                  <span className="hint">{formatWhen(message.receivedAt)}</span>
                </div>
              </li>
            ))}
          </ul>
        </article>
        <article className="card">
          <h2>Drafts waiting</h2>
          {drafts.length === 0 ? <p className="empty">No draft is waiting on a decision.</p> : null}
          <ul>
            {drafts.map((draft) => (
              <li key={draft.id}>
                <Link className="subject-link" href={`/inbox/${draft.messageId}`}>{draft.message.subject}</Link>
                <div className="form-row">
                  <Badge value={draft.tone} />
                  <span className="hint">{formatWhen(draft.updatedAt)}</span>
                </div>
              </li>
            ))}
          </ul>
          <p><Link href="/drafts">All drafts</Link></p>
        </article>
      </div>
    </section>
  );
}
