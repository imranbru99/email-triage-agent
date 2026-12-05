import { PageHeader } from "@/components/page-header";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";

export const metadata = { title: "Audit log" };

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ entity?: string }> }) {
  const params = await searchParams;
  const entity = (params.entity ?? "").slice(0, 40);
  const [rows, entities] = await Promise.all([
    prisma.auditLog.findMany({
      where: entity ? { entity } : undefined,
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: "desc" },
      take: 150,
    }),
    prisma.auditLog.findMany({ distinct: ["entity"], select: { entity: true }, orderBy: { entity: "asc" } }),
  ]);
  return (
    <section className="page">
      <PageHeader eyebrow="Trust" title="Audit log" lede="Sign-ins, letter changes, role edits, and job runs. Passwords are never written here." />
      <div className="filters">
        <a className={!entity ? "chip active" : "chip"} href="/admin/audit">All</a>
        {entities.map((item) => (
          <a key={item.entity} className={entity === item.entity ? "chip active" : "chip"} href={`/admin/audit?entity=${encodeURIComponent(item.entity)}`}>
            {item.entity}
          </a>
        ))}
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Entity</th><th>Detail</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatWhen(row.createdAt)}</td>
                <td>{row.user?.email ?? "public"}</td>
                <td>{row.action}</td>
                <td>{row.entity}{row.entityId ? ` · ${row.entityId.slice(0, 8)}` : ""}</td>
                <td><code>{row.meta}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
