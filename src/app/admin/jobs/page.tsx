import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { enqueueTriage, retryJob, runJobsNow } from "@/server/admin-actions";

export const metadata = { title: "Jobs" };

export default async function JobsPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <section className="page">
      <PageHeader
        eyebrow="Queue"
        title="Jobs"
        lede="Enqueue MAIL_TRIAGE to relabel the inbox. The same worker runs from this button or from npm run jobs. The job honors autoTriageEnabled and autoDraftEnabled."
      />
      <QueryBanner error={params.error} message={params.message} />
      <div className="form-row">
        <form action={enqueueTriage}>
          <button className="btn btn-primary" type="submit">Enqueue MAIL_TRIAGE</button>
        </form>
        <form action={runJobsNow}>
          <button className="btn btn-ghost" type="submit">Process pending jobs</button>
        </form>
      </div>
      <div className="table-wrap" style={{ marginTop: "1rem" }}>
        <table className="data">
          <thead><tr><th>Type</th><th>Status</th><th>Attempts</th><th>Result</th><th>When</th><th></th></tr></thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>{job.type}<div className="hint">{job.payload}</div></td>
                <td>{job.status}{job.lastError ? <div className="hint">{job.lastError}</div> : null}</td>
                <td>{job.attempts}</td>
                <td>{job.result}</td>
                <td>{formatWhen(job.createdAt)}</td>
                <td>
                  {job.status === "failed" ? (
                    <form action={retryJob}>
                      <input type="hidden" name="id" value={job.id} />
                      <button className="btn btn-ghost" type="submit">Retry</button>
                    </form>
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
