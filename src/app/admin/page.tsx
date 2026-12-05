import Link from "next/link";
import { BarChart } from "@/components/bar-chart";
import { PageHeader } from "@/components/page-header";
import { LABEL_COLORS, LABELS, PRIORITIES, PRIORITY_COLORS, titleCase } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { getFlags } from "@/lib/flags";

export const metadata = { title: "Studio overview" };

export default async function AdminHomePage() {
  const [flags, labelRows, priorityRows, users, pendingJobs, waitingDrafts] = await Promise.all([
    getFlags(),
    prisma.mailMessage.groupBy({ by: ["label"], _count: { _all: true } }),
    prisma.mailMessage.groupBy({ by: ["priority"], _count: { _all: true } }),
    prisma.user.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.replyDraft.count({ where: { status: "draft" } }),
  ]);
  const labelCount = (label: string) => labelRows.find((row) => row.label === label)?._count._all ?? 0;
  const priorityCount = (priority: string) => priorityRows.find((row) => row.priority === priority)?._count._all ?? 0;

  return (
    <section className="page">
      <PageHeader
        eyebrow="Studio"
        title="Mail, counted"
        lede="Charts read every letter on the desk. Flags decide whether a new paste or a MAIL_TRIAGE job applies rules and opens drafts."
        actions={<Link className="btn btn-primary" href="/admin/jobs">Job queue</Link>}
      />
      <div className="grid-3">
        <article className="stat"><p className="kicker">People</p><p className="stat-value">{users}</p></article>
        <article className="stat"><p className="kicker">Drafts waiting</p><p className="stat-value">{waitingDrafts}</p></article>
        <article className="stat"><p className="kicker">Jobs pending</p><p className="stat-value">{pendingJobs}</p></article>
      </div>
      <p className="hint">
        autoTriageEnabled is {flags.autoTriageEnabled ? "on" : "off"}. autoDraftEnabled is {flags.autoDraftEnabled ? "on" : "off"}.{" "}
        <Link href="/admin/settings">Change flags</Link>
      </p>
      <div className="grid-2" style={{ marginTop: "1rem" }}>
        <BarChart
          title="Mail by label"
          rows={LABELS.map((label) => ({ label: titleCase(label), count: labelCount(label), color: LABEL_COLORS[label] }))}
        />
        <BarChart
          title="Mail by priority"
          rows={PRIORITIES.map((priority) => ({
            label: titleCase(priority),
            count: priorityCount(priority),
            color: PRIORITY_COLORS[priority],
          }))}
        />
      </div>
    </section>
  );
}
