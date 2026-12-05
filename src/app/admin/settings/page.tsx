import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { ToneOptions } from "@/components/choice-options";
import { PageHeader } from "@/components/page-header";
import { prisma } from "@/lib/prisma";
import { saveSettings } from "@/server/admin-actions";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const rows = await prisma.setting.findMany({ orderBy: { key: "asc" } });
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return (
    <section className="page">
      <PageHeader
        eyebrow="Flags"
        title="Settings"
        lede="autoTriageEnabled controls labeling on paste and inside MAIL_TRIAGE. autoDraftEnabled controls automatic drafts. Write draft on a letter still works when the draft flag is off."
      />
      <ActionForm action={saveSettings} submitLabel="Save settings" className="form-grid card">
        <label className="check">
          <input type="checkbox" name="autoTriageEnabled" defaultChecked={map.autoTriageEnabled === "true"} />
          autoTriageEnabled
        </label>
        <label className="check">
          <input type="checkbox" name="autoDraftEnabled" defaultChecked={map.autoDraftEnabled === "true"} />
          autoDraftEnabled
        </label>
        <Field label="Site name" name="siteName" defaultValue={map.siteName ?? "Lumen Desk"} />
        <Field label="Support email" name="supportEmail" type="email" defaultValue={map.supportEmail ?? "hello@mailagent.test"} />
        <Field label="Default tone" name="defaultTone" as="select" defaultValue={map.defaultTone ?? "formal"}>
          <ToneOptions />
        </Field>
        <Field label="Extra key" name="extraKey" hint="Optional. Adds or updates another setting." />
        <Field label="Extra value" name="extraValue" />
      </ActionForm>
      <div className="table-wrap" style={{ marginTop: "1rem" }}>
        <table className="data">
          <thead><tr><th>Key</th><th>Value</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}><td>{row.key}</td><td>{row.value}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
