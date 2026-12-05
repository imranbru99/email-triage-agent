import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/badge";
import { PageHeader } from "@/components/page-header";
import { ToneOptions } from "@/components/choice-options";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { matchRules } from "@/lib/triage";
import { formatWhen } from "@/lib/format";
import { approveDraft, discardDraft, generateDraft, moveMessage, retuneMessage, updateDraft } from "@/server/mail-actions";

export const metadata = { title: "Letter" };

export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const message = await prisma.mailMessage.findFirst({
    where: { id, userId: user.id },
    include: { drafts: { orderBy: { createdAt: "desc" } } },
  });
  if (!message) notFound();
  if (!message.readAt) {
    await prisma.mailMessage.update({ where: { id }, data: { readAt: new Date() } });
  }
  const rules = await prisma.triageRule.findMany();
  const live = matchRules(message.subject, message.body, rules);

  return (
    <section className="page">
      <PageHeader
        eyebrow={`${message.fromName} · ${message.fromEmail}`}
        title={message.subject}
        lede={`Received ${formatWhen(message.receivedAt)}${message.snoozeUntil ? ` · snoozed until ${formatWhen(message.snoozeUntil)}` : ""}`}
        actions={<Link className="btn btn-ghost" href={`/inbox?folder=${message.folder}`}>Back to {message.folder}</Link>}
      />
      <div className="form-row" style={{ marginBottom: "0.8rem" }}>
        <Badge value={message.label} />
        <Badge value={message.priority} />
        <Badge value={message.folder} kind="normal" />
      </div>
      <p className="hint">
        {live.keyword
          ? `Current rules would label this ${live.label} / ${live.priority} because of “${live.keyword}”.`
          : "No active keyword matches. Current rules would leave this personal / normal."}
        {live.label !== message.label || live.priority !== message.priority
          ? ` Stored values are ${message.label} / ${message.priority}.`
          : " Stored values match the rules."}
      </p>
      <article className="card letter-body">{message.body}</article>
      <div className="form-row" style={{ margin: "0.8rem 0" }}>
        {message.folder !== "snoozed" ? (
          <form action={moveMessage}>
            <input type="hidden" name="id" value={message.id} />
            <input type="hidden" name="folder" value="snoozed" />
            <button className="btn btn-ghost" type="submit">Snooze until morning</button>
          </form>
        ) : null}
        {message.folder !== "archive" ? (
          <form action={moveMessage}>
            <input type="hidden" name="id" value={message.id} />
            <input type="hidden" name="folder" value="archive" />
            <button className="btn btn-ghost" type="submit">Archive</button>
          </form>
        ) : null}
        {message.folder !== "inbox" ? (
          <form action={moveMessage}>
            <input type="hidden" name="id" value={message.id} />
            <input type="hidden" name="folder" value="inbox" />
            <button className="btn btn-ghost" type="submit">Return to inbox</button>
          </form>
        ) : null}
        <form action={retuneMessage}>
          <input type="hidden" name="id" value={message.id} />
          <button className="btn btn-ghost" type="submit">Run rules again</button>
        </form>
      </div>

      <h2>Draft a reply</h2>
      <form action={generateDraft} className="form-row">
        <input type="hidden" name="messageId" value={message.id} />
        <label className="field" htmlFor="tone">
          <span>Tone</span>
          <select id="tone" name="tone" defaultValue="formal">
            <ToneOptions />
          </select>
        </label>
        <button className="btn btn-primary" type="submit">Write draft</button>
      </form>

      {message.drafts.map((draft) => (
        <article className="draft" key={draft.id} style={{ padding: "1rem", marginTop: "0.8rem" }}>
          <div className="letter-top">
            <strong>{draft.tone} draft</strong>
            <Badge value={draft.status} />
          </div>
          {draft.status === "draft" ? (
            <>
              <form action={updateDraft} className="form-grid">
                <input type="hidden" name="id" value={draft.id} />
                <label className="field" htmlFor={`body-${draft.id}`}>
                  <span>Body</span>
                  <textarea id={`body-${draft.id}`} name="body" defaultValue={draft.body} rows={10} />
                </label>
                <label className="field" htmlFor={`tone-${draft.id}`}>
                  <span>Tone</span>
                  <select id={`tone-${draft.id}`} name="tone" defaultValue={draft.tone}>
                    <ToneOptions />
                  </select>
                </label>
                <div className="form-row">
                  <button className="btn btn-ghost" type="submit">Save draft</button>
                </div>
              </form>
              <div className="form-row">
                <form action={approveDraft}>
                  <input type="hidden" name="id" value={draft.id} />
                  <button className="btn btn-primary" type="submit">Approve and file in Sent</button>
                </form>
                <form action={discardDraft}>
                  <input type="hidden" name="id" value={draft.id} />
                  <button className="btn btn-danger" type="submit">Discard</button>
                </form>
              </div>
            </>
          ) : (
            <pre className="letter-body">{draft.body}</pre>
          )}
        </article>
      ))}
    </section>
  );
}
