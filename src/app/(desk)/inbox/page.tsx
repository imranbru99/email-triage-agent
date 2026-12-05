import Link from "next/link";
import { Badge } from "@/components/badge";
import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { requireUser } from "@/lib/auth";
import { FOLDERS, LABELS, PAGE_SIZE, PRIORITIES, oneOf, titleCase } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { formatWhen, withQuery } from "@/lib/format";

export const metadata = { title: "Inbox" };

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ folder?: string; label?: string; priority?: string; q?: string; page?: string; error?: string; message?: string }>;
}) {
  const params = await searchParams;
  const user = await requireUser();
  const folder = oneOf(params.folder ?? "inbox", FOLDERS, "inbox");
  const label = params.label && (LABELS as readonly string[]).includes(params.label) ? params.label : "";
  const priority = params.priority && (PRIORITIES as readonly string[]).includes(params.priority) ? params.priority : "";
  const q = (params.q ?? "").trim().slice(0, 120);
  const page = Math.max(1, Number(params.page) || 1);
  const where = {
    userId: user.id,
    folder,
    ...(label ? { label } : {}),
    ...(priority ? { priority } : {}),
    ...(q
      ? {
          OR: [
            { subject: { contains: q } },
            { fromName: { contains: q } },
            { fromEmail: { contains: q } },
            { body: { contains: q } },
          ],
        }
      : {}),
  };
  const [total, messages, counts] = await Promise.all([
    prisma.mailMessage.count({ where }),
    prisma.mailMessage.findMany({
      where,
      orderBy: { receivedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.mailMessage.groupBy({
      by: ["folder"],
      where: { userId: user.id },
      _count: { _all: true },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const countFor = (name: string) => counts.find((row) => row.folder === name)?._count._all ?? 0;

  return (
    <section className="page">
      <PageHeader
        eyebrow="Mail"
        title={titleCase(folder)}
        lede="Filter the pile by label and priority. Unopened letters keep a copper mark."
        actions={<Link className="btn btn-primary" href="/inbox/new">Paste a letter</Link>}
      />
      <QueryBanner error={params.error} message={params.message} />
      <div className="tabs" role="tablist">
        {FOLDERS.map((item) => (
          <Link
            key={item}
            className={item === folder ? "tab active" : "tab"}
            href={withQuery("/inbox", { folder: item, label, priority, q })}
          >
            {titleCase(item)} ({countFor(item)})
          </Link>
        ))}
      </div>
      <div className="filters">
        <Link className={!label ? "chip active" : "chip"} href={withQuery("/inbox", { folder, priority, q })}>All labels</Link>
        {LABELS.map((item) => (
          <Link key={item} className={label === item ? "chip active" : "chip"} href={withQuery("/inbox", { folder, label: item, priority, q })}>
            {titleCase(item)}
          </Link>
        ))}
      </div>
      <div className="filters">
        <Link className={!priority ? "chip active" : "chip"} href={withQuery("/inbox", { folder, label, q })}>All priorities</Link>
        {PRIORITIES.map((item) => (
          <Link key={item} className={priority === item ? "chip active" : "chip"} href={withQuery("/inbox", { folder, label, priority: item, q })}>
            {titleCase(item)}
          </Link>
        ))}
      </div>
      <form className="search" action="/inbox" method="get">
        <input type="hidden" name="folder" value={folder} />
        {label ? <input type="hidden" name="label" value={label} /> : null}
        {priority ? <input type="hidden" name="priority" value={priority} /> : null}
        <input name="q" defaultValue={q} placeholder="Search sender or subject" aria-label="Search mail" />
        <button className="btn btn-ghost" type="submit">Search</button>
      </form>
      <div className="table-wrap" style={{ marginTop: "0.8rem" }}>
        <table className="data">
          <thead>
            <tr>
              <th>Letter</th>
              <th>Label</th>
              <th>Priority</th>
              <th>Received</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((message) => (
              <tr key={message.id}>
                <td>
                  {!message.readAt ? <span className="dot" aria-label="Not opened" /> : null}{" "}
                  <Link className="subject-link" href={`/inbox/${message.id}`}>{message.subject}</Link>
                  <div className="hint">{message.fromName} · {message.fromEmail}</div>
                </td>
                <td><Badge value={message.label} /></td>
                <td><Badge value={message.priority} /></td>
                <td>{formatWhen(message.receivedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {messages.length === 0 ? <p className="empty">Nothing in this pile. Paste a letter or switch folders.</p> : null}
      <p className="hint">
        Page {page} of {pages}.{" "}
        {page > 1 ? <Link href={withQuery("/inbox", { folder, label, priority, q, page: String(page - 1) })}>Previous</Link> : null}{" "}
        {page < pages ? <Link href={withQuery("/inbox", { folder, label, priority, q, page: String(page + 1) })}>Next</Link> : null}
      </p>
    </section>
  );
}
