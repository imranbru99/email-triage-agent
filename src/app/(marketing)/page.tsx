import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice, parseFeatures } from "@/lib/format";

export const metadata = {
  title: "Morning mail, already sorted",
  description:
    "Paste inbound email into Lumen Desk. Keyword rules label it urgent, finance, scheduling, newsletter, or personal, and a draft answers the first question.",
};

const SAMPLE = [
  {
    from: "Priya Shah",
    subject: "Need the signed copy before the deadline",
    label: "Urgent",
    tone: "badge-urgent",
    line: "Can you send the signed copy today?",
  },
  {
    from: "Ava Chen",
    subject: "Invoice 1842 is ready for payment",
    label: "Finance",
    tone: "badge-finance",
    line: "Can you confirm the payment date?",
  },
  {
    from: "Luis Ortega",
    subject: "Thursday product review",
    label: "Scheduling",
    tone: "badge-scheduling",
    line: "Can we move the meeting to 3pm?",
  },
];

export default async function HomePage() {
  const [testimonials, plans, posts] = await Promise.all([
    prisma.testimonial.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 2 }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Lumen Desk",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "AI Email Triage and Draft Reply Agent that labels pasted mail and drafts a reply from the first question.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="wrap hero">
        <div>
          <p className="eyebrow">AI Email Triage + Draft Reply Agent</p>
          <h1>The morning mail, already in piles.</h1>
          <p className="lede">
            Professionals paste the letter. Lumen Desk runs keyword rules, sets a label and a priority, and writes a
            draft that greets the sender, answers the first question, and signs off in a formal, friendly, or brief voice.
            No mailbox password. No paid model.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" href="/register">
              Open a desk
            </Link>
            <Link className="btn btn-ghost" href="/features">
              See how triage works
            </Link>
          </div>
        </div>
        <div className="letter-stack" aria-label="Sample labeled letters">
          {SAMPLE.map((letter) => (
            <article key={letter.subject} className="letter">
              <div className="letter-top">
                <strong>{letter.from}</strong>
                <span className={`badge ${letter.tone}`}>{letter.label}</span>
              </div>
              <h3>{letter.subject}</h3>
              <p>{letter.line}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap band">
        <p className="kicker">Three moves</p>
        <div className="grid-3">
          <article className="card">
            <p className="step-no">01</p>
            <h2>Capture</h2>
            <p>Paste the sender, subject, and body. The letter lands in your inbox. Provider sync, when it arrives, will use the same job queue.</p>
          </article>
          <article className="card">
            <p className="step-no">02</p>
            <h2>Label</h2>
            <p>Active rules look for keywords such as invoice, meeting, unsubscribe, or deadline. The strongest priority wins, and the label is stored on the letter.</p>
          </article>
          <article className="card">
            <p className="step-no">03</p>
            <h2>Answer</h2>
            <p>The draft quotes the first sentence that ends in a question mark, answers it, and closes with your name. Approve it and a copy is filed in Sent.</p>
          </article>
        </div>
      </section>

      <section className="wrap band">
        <p className="kicker">Five piles</p>
        <div className="label-grid">
          <article className="label-card"><strong>Urgent</strong><span>Deadlines and same-day asks.</span></article>
          <article className="label-card"><strong>Finance</strong><span>Invoices, payments, receipts.</span></article>
          <article className="label-card"><strong>Scheduling</strong><span>Meetings and calendar holds.</span></article>
          <article className="label-card"><strong>Newsletter</strong><span>Dispatches you can archive.</span></article>
          <article className="label-card"><strong>Personal</strong><span>Family notes and everything else.</span></article>
        </div>
      </section>

      <section className="wrap band">
        <p className="kicker">From the pilot desks</p>
        <div className="grid-3">
          {testimonials.map((item) => (
            <blockquote className="quote" key={item.id}>
              <p>{item.quote}</p>
              <footer>
                {item.name}, {item.role}, {item.company}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="wrap band">
        <div className="split">
          <div>
            <p className="kicker">Plans</p>
            <h2 className="serif" style={{ fontSize: "2.4rem", marginTop: 0 }}>Start on the free desk.</h2>
          </div>
          <Link className="btn btn-ghost" href="/pricing">Compare plans</Link>
        </div>
        <div className="grid-3">
          {plans.map((plan) => (
            <article className="card" key={plan.id}>
              <h3>{plan.name}</h3>
              <p className="stat-value">{formatPrice(plan.priceCents)}<span style={{ fontSize: "1rem" }}>/{plan.interval}</span></p>
              <p>{plan.description}</p>
              <ul>
                {parseFeatures(plan.features).slice(0, 3).map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap band">
        <p className="kicker">Journal</p>
        <div className="grid-2">
          {posts.map((post) => (
            <article className="card" key={post.id}>
              <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
              <p>{post.excerpt}</p>
              <Link href={`/blog/${post.slug}`}>Read the note</Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
