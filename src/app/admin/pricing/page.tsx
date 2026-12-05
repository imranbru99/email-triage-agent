import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { prisma } from "@/lib/prisma";
import { parseFeatures } from "@/lib/format";
import { savePlan } from "@/server/admin-actions";

export const metadata = { title: "Pricing admin" };

export default async function PricingAdminPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <section className="page">
      <PageHeader eyebrow="Public" title="Pricing" lede="Price is stored in cents. Features are one per line. The public page does not charge a card." />
      {plans.map((plan) => (
        <article className="card" key={plan.id} style={{ marginTop: "1rem" }}>
          <ActionForm action={savePlan} submitLabel={`Save ${plan.name}`}>
            <input type="hidden" name="id" value={plan.id} />
            <Field label="Name" name="name" id={`name-${plan.id}`} required defaultValue={plan.name} />
            <Field label="Price in cents" name="priceCents" id={`price-${plan.id}`} type="number" required defaultValue={String(plan.priceCents)} />
            <Field label="Sort order" name="sortOrder" id={`sort-${plan.id}`} type="number" defaultValue={String(plan.sortOrder)} />
            <Field label="Description" name="description" id={`desc-${plan.id}`} as="textarea" required rows={3} defaultValue={plan.description} />
            <Field label="Features" name="features" id={`feat-${plan.id}`} as="textarea" required rows={6} defaultValue={parseFeatures(plan.features).join("\n")} />
            <label className="check"><input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} /> Highlight on the pricing page</label>
          </ActionForm>
        </article>
      ))}
    </section>
  );
}
