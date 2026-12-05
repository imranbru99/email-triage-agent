# Lumen Desk

AI Email Triage + Draft Reply Agent for a professional, an assistant, and an admin. Letters are pasted in the app. Keyword rules set the label and priority. A draft greets the sender, answers the first question-mark sentence, and signs off in a formal, friendly, or brief tone.

There is no mailbox OAuth and no paid model API. A future provider sync is meant to enqueue the same `MAIL_TRIAGE` job this app already runs.

Website: https://imrandev.bd

## Features

- **Paste capture.** Add a letter with sender, subject, and body. It lands in the inbox for that signed-in desk. Nothing is pulled from Gmail, Outlook, or IMAP.
- **Keyword rules.** Each rule stores a keyword, a label, a priority, and an active flag. Inactive rules are ignored. The match with the highest priority is the one that sticks.
- **Five labels.** Urgent, finance, scheduling, newsletter, and personal. The inbox filters by label and by priority, and the admin charts count the same fields.
- **Draft from the question.** Formal, friendly, or brief. The body is a greeting, an answer to the first question-mark sentence, and a sign-off that uses your name, title, and signature.
- **Approve into Sent.** Approving a waiting draft marks it approved and files a sent copy with the subject prefixed Re:. Discard leaves the original letter where it is.
- **Snooze and archive.** Snooze moves a letter out of the inbox until the next morning at 8. Archive files it away. Either pile can return to the inbox.
- **Flags and the queue.** autoTriageEnabled and autoDraftEnabled gate automatic labeling and drafting. Admins enqueue a MAIL_TRIAGE job. npm run jobs works the pending rows.
- **Roles, audit, export.** Permissions live in the database. Staff cannot edit roles or delete users. The audit log records the change. CSV export downloads the mail table.

## Stack

- Next.js 15 App Router, React 19, TypeScript
- Tailwind CSS 4
- ESLint
- Prisma 6 with SQLite
- bcryptjs password hashes
- jose JWT in an httpOnly cookie (`lumen_session`)
- Route middleware plus permission checks against the database
- `Job` table and `npm run jobs`

## Setup

From this directory:

```bash
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run build
npm start
```

`npm run build` generates the Prisma client and then builds Next.js. The database file is `prisma/dev.db`. Prisma resolves `file:./dev.db` from the `prisma` folder. The app rewrites that relative URL to the same absolute file so Next.js and the job runner open it.

Copy `.env.example` to `.env` if you are starting fresh. `JWT_SECRET` must be at least 32 characters. Set `NEXT_PUBLIC_SITE_URL` to an `https://` origin in production so the session cookie is marked Secure. On local `http://localhost` the cookie stays usable when you run `npm start`.

## Accounts

| Role | Email | Password |
| --- | --- | --- |
| ADMIN | admin@mailagent.test | Admin12345! |
| STAFF | staff@mailagent.test | Staff12345! |
| USER | user@mailagent.test | User12345! |

Registration creates another user. Only an admin can assign the admin role, edit the permission matrix, or delete a user. Staff can update profiles and the rest of the studio. Nobody can delete their own account or the last admin.

Change these passwords before any public deploy. The sign-in page lists them so a local desk is usable.

## What the desk does

1. Paste a letter (sender, subject, body).
2. If `autoTriageEnabled` is on, active rules scan the subject and body. The highest priority match wins. No match becomes personal / normal.
3. If `autoDraftEnabled` is on, a draft is saved in the default tone.
4. You can write another draft in formal, friendly, or brief, edit it, discard it, or approve it.
5. Approve marks the draft approved and files a copy in Sent with the subject prefixed `Re:`. It does not transmit email.
6. Snooze moves a letter out of the inbox until 8:00 the next morning. Archive files it away. Either can return to the inbox.

Seeded rules match the sample letters: invoice and payment are finance, meeting and calendar are scheduling, deadline and urgent are urgent, newsletter and unsubscribe are newsletter, family is personal. The rule for `fyi` is inactive so it never matches.

## Jobs

The admin Jobs screen has **Enqueue MAIL_TRIAGE**. The worker relabels inbox letters and, when `autoDraftEnabled` is on, opens a draft for letters that do not already have one. If `autoTriageEnabled` is off, the job completes and leaves labels unchanged.

```bash
npm run jobs
```

The same processor runs from **Process pending jobs** in the studio. Seed data includes one completed job and one pending job.

## Feature flags

Stored in `Setting` and edited at `/admin/settings`:

- `autoTriageEnabled` — label and priority on paste, and inside `MAIL_TRIAGE`
- `autoDraftEnabled` — automatic drafts on paste and inside the job

**Write draft** on a letter still works when automatic drafts are off.

## Routes

Public: `/`, `/about`, `/features`, `/pricing`, `/blog`, `/blog/[slug]`, `/contact`, `/login`, `/register`, `/privacy`, `/terms`

Desk: `/dashboard`, `/inbox`, `/inbox/new`, `/inbox/[id]`, `/drafts`, `/notifications`, `/settings`

Studio (admin and staff): `/admin`, `/admin/messages`, `/admin/messages/[id]`, `/admin/rules`, `/admin/drafts`, `/admin/drafts/[id]`, `/admin/users`, `/admin/users/[id]`, `/admin/roles`, `/admin/audit`, `/admin/jobs`, `/admin/settings`, `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]`, `/admin/notifications`, `/admin/contacts`, `/admin/testimonials`, `/admin/pricing`, `/admin/media`, `/admin/export`

CSV: `GET /api/export/messages` (permission `export.csv`)

Also: `/sitemap.xml`, `/robots.txt`, and the not-found and error screens.

## Models

User, Role, Permission, RolePermission, MailMessage, ReplyDraft, TriageRule, Notification, AuditLog, MediaAsset, Setting, BlogPost, ContactMessage, Testimonial, PricingPlan, Job.

## Permissions

Permissions live in the database and are checked on every mutation. Middleware only checks that a signed-in admin or staff JWT may open `/admin`. The layout loads the role from the database again.

Staff do not receive `roles.write` or `users.delete`. The admin role cannot be saved without those two keys. System roles (`ADMIN`, `STAFF`, `USER`) cannot be deleted.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | `prisma generate` and `next build` |
| `npm start` | Production server |
| `npm run lint` | ESLint |
| `npm run jobs` | Process pending jobs |
| `npm run db:migrate` | `prisma migrate dev` |
| `npm run db:seed` | Resets demo rows and seeds again |
| `npm run db:reset` | Drops the database, migrates, and seeds |

Seeding deletes existing desk data and recreates the demo. Do not run it against a database you need to keep.

## Honest limits

- No live mailbox connection. Capture is paste. Provider sync is a future producer of `MAIL_TRIAGE` jobs, not a connector in this build.
- Drafts are templates. They are not written by a language model, and no paid API is called.
- Approving a draft files it in Sent inside this app. It does not send email.
- Pricing is a catalog. There is no card checkout.
- Media records point at site paths. There is no binary upload.
- One SQLite file, one process. It is not a multi-instance deployment.
- Login is not rate limited.
- The session cookie carries the role for routing. Mutations re-read permissions from the database, so a demoted person loses write access immediately and loses `/admin` on the next sign-in if the cookie still says otherwise. The admin layout also refuses non-admin, non-staff roles from the database.
- Testimonials are sample voices for the product pages, not verified customer reviews.

## Contact

Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
