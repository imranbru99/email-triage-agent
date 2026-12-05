import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { savePost } from "@/server/admin-actions";

export const metadata = { title: "New note" };

export default function NewPostPage() {
  return (
    <section className="page">
      <PageHeader eyebrow="Journal" title="New note" lede="Separate paragraphs with a blank line. Start a line with ## for a heading." />
      <ActionForm action={savePost} submitLabel="Publish note" className="form-grid card">
        <Field label="Title" name="title" required />
        <Field label="Slug" name="slug" required hint="lowercase-words-with-hyphens" />
        <Field label="Excerpt" name="excerpt" as="textarea" required rows={3} />
        <Field label="Author" name="authorName" required defaultValue="Lumen Desk" />
        <Field label="Body" name="content" as="textarea" required rows={14} />
        <label className="check"><input type="checkbox" name="published" defaultChecked /> Published</label>
      </ActionForm>
    </section>
  );
}
