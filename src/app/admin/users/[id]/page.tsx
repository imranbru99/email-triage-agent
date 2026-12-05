import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { requireDeskRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateUserAdmin } from "@/server/admin-actions";

export const metadata = { title: "Edit user" };

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const actor = await requireDeskRole();
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  const isAdmin = actor.role.name === "ADMIN";
  return (
    <section className="page">
      <PageHeader eyebrow={user.role.name} title={user.name} lede={isAdmin ? "Admins can move this person to another role." : "Staff can update profile fields. The role stays put."} />
      <ActionForm action={updateUserAdmin} submitLabel="Save user" className="form-grid card">
        <input type="hidden" name="id" value={user.id} />
        <Field label="Name" name="name" required defaultValue={user.name} />
        <Field label="Email" name="email" type="email" required defaultValue={user.email} />
        <Field label="Title" name="title" defaultValue={user.title} />
        <Field label="Signature" name="signature" as="textarea" rows={3} defaultValue={user.signature} />
        <Field label="Theme" name="theme" as="select" defaultValue={user.theme}>
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </Field>
        {isAdmin ? (
          <Field label="Role" name="roleId" as="select" defaultValue={user.roleId}>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>{role.name}</option>
            ))}
          </Field>
        ) : (
          <p>Role: {user.role.name}</p>
        )}
        <Field label="New password" name="password" type="password" hint="Leave blank to keep the current password." />
      </ActionForm>
    </section>
  );
}
