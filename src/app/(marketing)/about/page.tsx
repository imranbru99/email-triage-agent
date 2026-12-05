import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "Lumen Desk is a correspondence desk for professionals, assistants, and admins who sort mail before they answer it.",
};

export default function AboutPage() {
  return (
    <article className="wrap-narrow page">
      <p className="eyebrow">About</p>
      <h1>A desk for people who answer for a living.</h1>
      <div className="prose">
        <p>
          Lumen Desk is the AI Email Triage and Draft Reply Agent for a professional, the assistant who covers that desk, and the admin who keeps the rules honest. Mail arrives mixed: a deadline, an invoice, a meeting move, a newsletter, a family note. The product puts each letter in a pile before anyone writes back.
        </p>
        <h2>What “AI” means here</h2>
        <p>
          Triage is a keyword engine, not a call to a paid model. You keep the rules: invoice means finance, meeting means scheduling, deadline means urgent. When two rules match, the higher priority wins. The draft is a template. It greets the sender, quotes the first question-mark sentence, answers that question, and signs off in the tone you pick.
        </p>
        <h2>What it refuses to do</h2>
        <p>
          There is no mailbox OAuth and no stored provider password. You paste the letter, so the product is usable on day one. A future sync will drop new mail onto the same MAIL_TRIAGE job instead of inventing a second path. Pricing on the public site is a catalog. This build does not charge a card.
        </p>
        <h2>Who holds which keys</h2>
        <p>
          A user works their own inbox, drafts, and profile. Staff can run the studio: messages, rules, drafts, audit, jobs, settings, and the journal. Staff cannot change the permission matrix and cannot delete users. Admins can. Every sensitive change is written to the audit log.
        </p>
      </div>
    </article>
  );
}
