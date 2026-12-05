import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { changePassword, updateProfile } from "@/server/auth-actions";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <section className="page">
      <PageHeader
        eyebrow="Profile"
        title="Settings"
        lede={`Signed in as ${user.email}. Role: ${user.role.name}. Draft sign-offs use the name, title, and signature below.`}
      />
      <div className="grid-2">
        <ActionForm action={updateProfile} submitLabel="Save profile" className="form-grid card">
          <Field label="Name" name="name" required defaultValue={user.name} />
          <Field label="Title" name="title" defaultValue={user.title} hint="Printed under a formal sign-off." />
          <Field label="Signature" name="signature" as="textarea" rows={3} defaultValue={user.signature} />
          <Field label="Theme" name="theme" as="select" defaultValue={user.theme}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </Field>
        </ActionForm>
        <ActionForm action={changePassword} submitLabel="Update password" className="form-grid card">
          <Field label="Current password" name="current" type="password" required autoComplete="current-password" />
          <Field label="New password" name="next" type="password" required autoComplete="new-password" hint="At least 8 characters." />
        </ActionForm>
      </div>
    </section>
  );
}
