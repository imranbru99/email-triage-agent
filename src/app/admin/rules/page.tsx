import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Field } from "@/components/field";
import { LabelOptions, PriorityOptions } from "@/components/choice-options";
import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { Badge } from "@/components/badge";
import { hasPermission, requireDeskRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteRule, saveRule } from "@/server/admin-actions";

export const metadata = { title: "Triage rules" };

export default async function RulesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const actor = await requireDeskRole();
  const canWrite = hasPermission(actor, "rules.write");
  const rules = await prisma.triageRule.findMany({ orderBy: { keyword: "asc" } });
  return (
    <section className="page">
      <PageHeader eyebrow="Triage" title="Rules" lede="A letter matches when the keyword appears in the subject or body. The highest priority among matches wins." />
      <QueryBanner error={params.error} />
      {canWrite ? (
        <ActionForm action={saveRule} submitLabel="Add rule" className="form-grid card">
          <Field label="Keyword" name="keyword" required hint="Stored in lowercase. Example: invoice" />
          <Field label="Label" name="label" as="select" defaultValue="personal"><LabelOptions /></Field>
          <Field label="Priority" name="priority" as="select" defaultValue="normal"><PriorityOptions /></Field>
          <label className="check"><input type="checkbox" name="active" defaultChecked /> Active</label>
        </ActionForm>
      ) : null}
      <div className="form-grid" style={{ marginTop: "1rem" }}>
        {rules.map((rule) => (
          <article className="card" key={rule.id}>
            <div className="letter-top">
              <strong>{rule.keyword}</strong>
              <span className="form-row">
                <Badge value={rule.label} />
                <Badge value={rule.priority} />
                <Badge value={rule.active ? "active" : "off"} kind={rule.active ? "approved" : "discarded"} />
              </span>
            </div>
            {canWrite ? (
              <>
                <ActionForm action={saveRule} submitLabel="Update rule">
                  <input type="hidden" name="id" value={rule.id} />
                  <Field label="Keyword" name="keyword" id={`kw-${rule.id}`} required defaultValue={rule.keyword} />
                  <Field label="Label" name="label" id={`lb-${rule.id}`} as="select" defaultValue={rule.label}><LabelOptions /></Field>
                  <Field label="Priority" name="priority" id={`pr-${rule.id}`} as="select" defaultValue={rule.priority}><PriorityOptions /></Field>
                  <label className="check"><input type="checkbox" name="active" defaultChecked={rule.active} /> Active</label>
                </ActionForm>
                <ConfirmSubmit action={deleteRule} fields={{ id: rule.id }} label="Delete rule" confirm={`Delete the rule for ${rule.keyword}?`} />
              </>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
