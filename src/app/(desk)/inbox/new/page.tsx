import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { LabelOptions, PriorityOptions } from "@/components/choice-options";
import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { getFlags } from "@/lib/flags";
import { prisma } from "@/lib/prisma";
import { createMessage } from "@/server/mail-actions";
import { titleCase } from "@/lib/constants";

export const metadata = { title: "Paste a letter" };

export default async function NewMessagePage() {
  await requireUser();
  const [flags, rules] = await Promise.all([
    getFlags(),
    prisma.triageRule.findMany({ where: { active: true }, orderBy: { keyword: "asc" } }),
  ]);
  return (
    <section className="page">
      <PageHeader
        eyebrow="Capture"
        title="Paste a letter"
        lede={
          flags.autoTriageEnabled
            ? "Automatic triage is on. The active rules below will set the label and priority."
            : "Automatic triage is off. Pick a label and priority. A MAIL_TRIAGE job can relabel the inbox later if an admin turns the flag back on."
        }
      />
      <div className="grid-2">
        <ActionForm action={createMessage} submitLabel="File on the desk">
          <Field label="Sender name" name="fromName" required />
          <Field label="Sender email" name="fromEmail" type="email" required />
          <Field label="Subject" name="subject" required />
          <Field label="Body" name="body" as="textarea" required rows={10} hint="Include the question you want the draft to answer." />
          <Field label="Received" name="receivedAt" type="datetime-local" />
          {flags.autoTriageEnabled ? null : (
            <>
              <Field label="Label" name="label" as="select" defaultValue="personal"><LabelOptions /></Field>
              <Field label="Priority" name="priority" as="select" defaultValue="normal"><PriorityOptions /></Field>
            </>
          )}
        </ActionForm>
        <aside className="card">
          <h2>Active rules</h2>
          <ul className="rule-list">
            {rules.map((rule) => (
              <li key={rule.id}>
                <strong>{rule.keyword}</strong> → {titleCase(rule.label)} / {titleCase(rule.priority)}
              </li>
            ))}
          </ul>
          <p className="hint">
            {flags.autoDraftEnabled
              ? "A formal draft is saved with the letter."
              : "Automatic drafts are off. You can still write one from the letter."}
          </p>
        </aside>
      </div>
    </section>
  );
}
