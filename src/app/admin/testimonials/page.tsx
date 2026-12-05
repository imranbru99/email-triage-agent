import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { prisma } from "@/lib/prisma";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";

export const metadata = { title: "Stories" };

export default async function TestimonialsPage() {
  const rows = await prisma.testimonial.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <section className="page">
      <PageHeader eyebrow="Public" title="Stories" lede="These quotes appear on the home page. They are sample voices for the product, not verified customer reviews." />
      <ActionForm action={saveTestimonial} submitLabel="Add story" className="form-grid card">
        <Field label="Name" name="name" required />
        <Field label="Role" name="role" required />
        <Field label="Company" name="company" required />
        <Field label="Quote" name="quote" as="textarea" required rows={4} />
      </ActionForm>
      {rows.map((row) => (
        <article className="card" key={row.id} style={{ marginTop: "1rem" }}>
          <ActionForm action={saveTestimonial} submitLabel="Save story">
            <input type="hidden" name="id" value={row.id} />
            <Field label="Name" name="name" id={`n-${row.id}`} required defaultValue={row.name} />
            <Field label="Role" name="role" id={`r-${row.id}`} required defaultValue={row.role} />
            <Field label="Company" name="company" id={`c-${row.id}`} required defaultValue={row.company} />
            <Field label="Quote" name="quote" id={`q-${row.id}`} as="textarea" required rows={4} defaultValue={row.quote} />
          </ActionForm>
          <ConfirmSubmit action={deleteTestimonial} fields={{ id: row.id }} label="Delete" confirm="Delete this story?" />
        </article>
      ))}
    </section>
  );
}
