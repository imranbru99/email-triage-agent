import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Lumen Desk stores: accounts, pasted mail, drafts, contacts, and a session cookie.",
};

export default function PrivacyPage() {
  return (
    <article className="wrap-narrow page">
      <p className="eyebrow">Privacy · December 4, 2026</p>
      <h1>What this desk stores.</h1>
      <div className="prose">
        <p>
          Lumen Desk keeps data in a SQLite file on the server that runs the app. It does not sell data and it does not send letter text to a third-party model.
        </p>
        <h2>Accounts</h2>
        <p>
          Registration stores your name, email, a bcrypt password hash, an optional title and signature, and a theme preference. The password itself is not stored and is not written to the audit log.
        </p>
        <h2>Mail you paste</h2>
        <p>
          Letters, labels, priorities, folders, and reply drafts stay attached to your user id. Admins and staff with the right permission can see them in the studio. Delete a letter from the studio and its drafts go with it.
        </p>
        <h2>Contact notes</h2>
        <p>
          The public contact form stores name, email, subject, and message, then notifies admin accounts inside the app.
        </p>
        <h2>Cookies</h2>
        <p>
          Sign-in sets an httpOnly cookie named lumen_session. It holds a signed JWT and lasts seven days. The theme toggle stores light, dark, or system in local storage on your browser. The cookie is marked Secure only when NEXT_PUBLIC_SITE_URL starts with https.
        </p>
        <h2>Questions</h2>
        <p>Write hello@mailagent.test or use the contact form. Include the email on the account if you want a row deleted.</p>
      </div>
    </article>
  );
}
