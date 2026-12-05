import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { QueryBanner } from "@/components/query-banner";
import { hasPermission, requireDeskRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDay } from "@/lib/format";
import { createUserAdmin, deleteUserAdmin } from "@/server/admin-actions";

export const metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const actor = await requireDeskRole();
  const canDelete = hasPermission(actor, "users.delete");
  const [users, roles] = await Promise.all([
    prisma.user.findMany({ include: { role: true }, orderBy: { createdAt: "asc" } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  const assignable = actor.role.name === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  return (
    <section className="page">
      <PageHeader eyebrow="People" title="Users" lede="Staff can add accounts and edit profiles. Only an admin can delete a user or assign the admin role." />
      <QueryBanner error={params.error} />
      <ActionForm action={createUserAdmin} submitLabel="Create user" className="form-grid card">
        <Field label="Name" name="name" required />
        <Field label="Email" name="email" type="email" required />
        <Field label="Password" name="password" type="password" required hint="At least 8 characters." />
        <Field label="Title" name="title" />
        <Field label="Role" name="roleId" as="select" required defaultValue={assignable.find((role) => role.name === "USER")?.id}>
          {assignable.map((role) => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </Field>
      </ActionForm>
      <div className="table-wrap" style={{ marginTop: "1rem" }}>
        <table className="data">
          <thead><tr><th>Person</th><th>Role</th><th>Joined</th><th></th></tr></thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <Link className="subject-link" href={`/admin/users/${user.id}`}>{user.name}</Link>
                  <div className="hint">{user.email}</div>
                </td>
                <td>{user.role.name}</td>
                <td>{formatDay(user.createdAt)}</td>
                <td>
                  {canDelete && user.id !== actor.id ? (
                    <ConfirmSubmit action={deleteUserAdmin} fields={{ id: user.id }} label="Delete" confirm={`Delete ${user.email}?`} />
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
