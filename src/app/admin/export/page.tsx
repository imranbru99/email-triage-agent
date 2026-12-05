import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { hasPermission, requireDeskRole } from "@/lib/auth";

export const metadata = { title: "Export" };

export default async function ExportPage() {
  const actor = await requireDeskRole();
  const allowed = hasPermission(actor, "export.csv");
  return (
    <section className="page">
      <PageHeader
        eyebrow="Data"
        title="CSV export"
        lede="Downloads up to 5,000 letters with sender, subject, body, folder, priority, label, time, and owner email."
      />
      {allowed ? (
        <a className="btn btn-primary" href="/api/export/messages">Download lumen-mail.csv</a>
      ) : (
        <p className="banner bad" role="alert">Your role cannot export mail.</p>
      )}
      <p><Link href="/admin/messages">Back to messages</Link></p>
    </section>
  );
}
