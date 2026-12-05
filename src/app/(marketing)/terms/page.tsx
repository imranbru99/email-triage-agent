import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using Lumen Desk, a local correspondence desk without mailbox access or card billing.",
};

export default function TermsPage() {
  return (
    <article className="wrap-narrow page">
      <p className="eyebrow">Terms · December 4, 2026</p>
      <h1>Use the desk for mail you are allowed to hold.</h1>
      <div className="prose">
        <p>
          Lumen Desk is software for sorting and answering correspondence you paste in yourself. By creating an account you agree to these terms.
        </p>
        <h2>Your letters</h2>
        <p>
          You are responsible for the text you paste. Do not upload mail you are not allowed to store. The product does not connect to a live mailbox, and you should not type a provider password into any field.
        </p>
        <h2>Drafts are templates</h2>
        <p>
          A draft is assembled from the letter and a tone. Read it before you approve. Approving files a sent copy in this app. It does not transmit email to the sender.
        </p>
        <h2>Accounts and roles</h2>
        <p>
          Keep your password private. Admins may change roles and remove accounts other than the last remaining admin. Staff may edit records they are permitted to touch, and they may not delete users or rewrite the permission matrix.
        </p>
        <h2>Plans</h2>
        <p>
          Published prices describe intended desks. This build does not process payments, so choosing a plan on the pricing page only starts a free user account.
        </p>
        <h2>No warranty</h2>
        <p>
          The software is provided as a working desk for a single SQLite instance. It is not a guaranteed delivery service, a law firm, or a financial ledger. To the extent the law allows, the operator is not liable for decisions you make from a draft.
        </p>
        <h2>Contact</h2>
        <p>Questions about these terms go to hello@mailagent.test.</p>
      </div>
    </article>
  );
}
