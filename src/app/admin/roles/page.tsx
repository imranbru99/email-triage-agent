import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { PERMISSIONS } from "@/lib/constants";
import { hasPermission, requireDeskRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteRole, saveRole } from "@/server/admin-actions";

export const metadata = { title: "Roles" };

export default async function RolesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const actor = await requireDeskRole();
  const canEdit = hasPermission(actor, "roles.write");
  const roles = await prisma.role.findMany({
    include: { permissions: { include: { permission: true } }, _count: { select: { users: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <section className="page">
      <PageHeader
        eyebrow="Access"
        title="Roles"
        lede={canEdit ? "Permissions are checked in the database on every change." : "Staff can review roles. Only an admin can change them."}
      />
      <QueryBanner error={params.error} />
      {canEdit ? (
        <ActionForm action={saveRole} submitLabel="Create role" className="form-grid card">
          <Field label="Name" name="name" required hint="Letters only, stored in uppercase." />
          <Field label="Description" name="description" required />
          <div className="perms">
            {PERMISSIONS.map((permission) => (
              <label className="check" key={permission.key}>
                <input type="checkbox" name="permissions" value={permission.key} />
                {permission.key}
              </label>
            ))}
          </div>
        </ActionForm>
      ) : null}
      {roles.map((role) => {
        const keys = new Set(role.permissions.map((row) => row.permission.key));
        return (
          <article className="card" key={role.id} style={{ marginTop: "1rem" }}>
            <div className="letter-top">
              <h2 style={{ margin: 0 }}>{role.name}</h2>
              <span className="hint">
                {role._count.users} {role._count.users === 1 ? "person" : "people"}
                {role.system ? " · system" : ""}
              </span>
            </div>
            <p>{role.description}</p>
            {canEdit ? (
              <>
                <ActionForm action={saveRole} submitLabel="Save permissions">
                  <input type="hidden" name="id" value={role.id} />
                  <Field label="Description" name="description" id={`desc-${role.id}`} required defaultValue={role.description} />
                  <div className="perms">
                    {PERMISSIONS.map((permission) => (
                      <label className="check" key={permission.key}>
                        <input type="checkbox" name="permissions" value={permission.key} defaultChecked={keys.has(permission.key)} />
                        <span>{permission.key}<small style={{ display: "block" }}>{permission.description}</small></span>
                      </label>
                    ))}
                  </div>
                </ActionForm>
                {role.system ? null : (
                  <ConfirmSubmit action={deleteRole} fields={{ id: role.id }} label="Delete role" confirm={`Delete ${role.name}?`} />
                )}
              </>
            ) : (
              <ul>
                {[...keys].sort().map((key) => (
                  <li key={key}>{key}</li>
                ))}
              </ul>
            )}
          </article>
        );
      })}
    </section>
  );
}
