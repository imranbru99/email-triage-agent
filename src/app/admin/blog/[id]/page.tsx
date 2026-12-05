import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { prisma } from "@/lib/prisma";
import { savePost } from "@/server/admin-actions";

export const metadata = { title: "Edit note" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <section className="page">
      <PageHeader eyebrow={post.slug} title="Edit note" />
      <ActionForm action={savePost} submitLabel="Save note" className="form-grid card">
        <input type="hidden" name="id" value={post.id} />
        <Field label="Title" name="title" required defaultValue={post.title} />
        <Field label="Slug" name="slug" required defaultValue={post.slug} />
        <Field label="Excerpt" name="excerpt" as="textarea" required rows={3} defaultValue={post.excerpt} />
        <Field label="Author" name="authorName" required defaultValue={post.authorName} />
        <Field label="Body" name="content" as="textarea" required rows={14} defaultValue={post.content} />
        <label className="check"><input type="checkbox" name="published" defaultChecked={post.published} /> Published</label>
      </ActionForm>
    </section>
  );
}
