import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Features",
  description: "Capture, keyword triage, draft replies, snooze, archive, roles, audit, jobs, and CSV export in Lumen Desk.",
};

const FEATURES = [
  {
    title: "Paste capture",
    body: "Add a letter with sender, subject, and body. It lands in the inbox for that signed-in desk. Nothing is pulled from Gmail, Outlook, or IMAP.",
  },
  {
    title: "Keyword rules",
    body: "Each rule stores a keyword, a label, a priority, and an active flag. Inactive rules are ignored. The match with the highest priority is the one that sticks.",
  },
  {
    title: "Five labels",
    body: "Urgent, finance, scheduling, newsletter, and personal. The inbox filters by label and by priority, and the admin charts count the same fields.",
  },
  {
    title: "Draft from the question",
    body: "Formal, friendly, or brief. The body is a greeting, an answer to the first question-mark sentence, and a sign-off that uses your name, title, and signature.",
  },
  {
    title: "Approve into Sent",
    body: "Approving a waiting draft marks it approved and files a sent copy with the subject prefixed Re:. Discard leaves the original letter where it is.",
  },
  {
    title: "Snooze and archive",
    body: "Snooze moves a letter out of the inbox until the next morning at 8. Archive files it away. Either pile can return to the inbox.",
  },
  {
    title: "Flags and the queue",
    body: "autoTriageEnabled and autoDraftEnabled gate automatic labeling and drafting. Admins enqueue a MAIL_TRIAGE job. npm run jobs works the pending rows.",
  },
  {
    title: "Roles, audit, export",
    body: "Permissions live in the database. Staff cannot edit roles or delete users. The audit log records the change. CSV export downloads the mail table.",
  },
];

export default function FeaturesPage() {
  return (
    <article className="wrap page">
      <p className="eyebrow">Features</p>
      <h1>The whole loop, on one desk.</h1>
      <p className="lede">Every item below is wired to a table, a form, or a job. There is no preview mode and no locked demo button.</p>
      <div className="grid-2" style={{ marginTop: "1.2rem" }}>
        {FEATURES.map((feature) => (
          <article className="card" key={feature.title}>
            <h2>{feature.title}</h2>
            <p>{feature.body}</p>
          </article>
        ))}
      </div>
      <p style={{ marginTop: "1.4rem" }}>
        <Link className="btn btn-primary" href="/register">Create a desk</Link>
      </p>
    </article>
  );
}
