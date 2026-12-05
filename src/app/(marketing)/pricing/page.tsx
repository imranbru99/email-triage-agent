import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice, parseFeatures } from "@/lib/format";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Desk, Practice, and Chambers plans for Lumen Desk. Billing is not connected in this build.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article className="wrap page">
      <p className="eyebrow">Pricing</p>
      <h1>Three desks. No card form.</h1>
      <p className="lede">
        The prices below are stored in the database and edited by an admin. This build does not take payment. Creating an account opens the free desk with the same triage and drafts.
      </p>
      <div className="grid-3" style={{ marginTop: "1.2rem" }}>
        {plans.map((plan) => (
          <article className="card" key={plan.id} style={plan.highlighted ? { borderColor: "var(--copper)" } : undefined}>
            <p className="kicker">{plan.highlighted ? "Most used" : "Plan"}</p>
            <h2>{plan.name}</h2>
            <p className="stat-value">
              {formatPrice(plan.priceCents)}
              <span style={{ fontSize: "1rem" }}>/{plan.interval}</span>
            </p>
            <p>{plan.description}</p>
            <ul>
              {parseFeatures(plan.features).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <Link className="btn btn-primary" href="/register">Start on this desk</Link>
          </article>
        ))}
      </div>
    </article>
  );
}
