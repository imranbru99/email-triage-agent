import bcrypt from "bcryptjs";
import { PERMISSIONS, STAFF_DENIED, USER_PERMISSIONS } from "../src/lib/constants";
import { buildReply } from "../src/lib/draft";
import { prisma } from "../src/lib/prisma";
import { matchRules } from "../src/lib/triage";

function daysAgo(days: number, hour = 9) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 20, 0, 0);
  return date;
}

async function main() {
  await prisma.replyDraft.deleteMany();
  await prisma.mailMessage.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.job.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.triageRule.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();

  await prisma.permission.createMany({ data: PERMISSIONS });
  const permissions = await prisma.permission.findMany();
  const byKey = Object.fromEntries(permissions.map((permission) => [permission.key, permission.id]));

  async function makeRole(name: string, description: string, keys: string[]) {
    const role = await prisma.role.create({ data: { name, description, system: true } });
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId: role.id, permissionId: byKey[key] })),
    });
    return role;
  }

  const adminRole = await makeRole(
    "ADMIN",
    "Full studio access, including roles and user deletion.",
    PERMISSIONS.map((permission) => permission.key),
  );
  const staffRole = await makeRole(
    "STAFF",
    "Runs the studio. Cannot edit roles or delete users.",
    PERMISSIONS.map((permission) => permission.key).filter((key) => !STAFF_DENIED.has(key)),
  );
  const userRole = await makeRole(
    "USER",
    "Works one inbox: capture, triage, drafts, snooze, and archive.",
    [...USER_PERMISSIONS],
  );

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@mailagent.test",
      name: "Lumen Admin",
      passwordHash: adminHash,
      title: "Administrator",
      signature: "Lumen Desk",
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@mailagent.test",
      name: "Lumen Staff",
      passwordHash: staffHash,
      title: "Desk associate",
      signature: "Lumen Desk",
      roleId: staffRole.id,
    },
  });
  const user = await prisma.user.create({
    data: {
      email: "user@mailagent.test",
      name: "Jordan Hale",
      passwordHash: userHash,
      title: "Correspondence lead",
      signature: "Lumen Desk · Jordan Hale",
      roleId: userRole.id,
    },
  });

  const ruleRows: { keyword: string; label: string; priority: string; active: boolean }[] = [
    { keyword: "urgent", label: "urgent", priority: "urgent", active: true },
    { keyword: "asap", label: "urgent", priority: "urgent", active: true },
    { keyword: "deadline", label: "urgent", priority: "urgent", active: true },
    { keyword: "invoice", label: "finance", priority: "high", active: true },
    { keyword: "payment", label: "finance", priority: "high", active: true },
    { keyword: "receipt", label: "finance", priority: "high", active: true },
    { keyword: "meeting", label: "scheduling", priority: "normal", active: true },
    { keyword: "calendar", label: "scheduling", priority: "normal", active: true },
    { keyword: "schedule", label: "scheduling", priority: "normal", active: true },
    { keyword: "unsubscribe", label: "newsletter", priority: "low", active: true },
    { keyword: "newsletter", label: "newsletter", priority: "low", active: true },
    { keyword: "family", label: "personal", priority: "normal", active: true },
    { keyword: "fyi", label: "personal", priority: "low", active: false },
  ];
  await prisma.triageRule.createMany({ data: ruleRows });
  const rules = await prisma.triageRule.findMany();

  type Sample = {
    fromName: string;
    fromEmail: string;
    subject: string;
    body: string;
    folder: string;
    receivedAt: Date;
    readAt: Date | null;
    snoozeUntil?: Date | null;
    tone?: "formal" | "friendly" | "brief";
    draftStatus?: "draft" | "approved";
  };

  const samples: Sample[] = [
    {
      fromName: "Ava Chen",
      fromEmail: "ava.chen@northline.example",
      subject: "Invoice 1842 is ready for payment",
      body: "Hello Jordan,\n\nInvoice 1842 for the March retainer is written out here because this desk takes pasted mail. The total is $4,800 and the payment window closes Friday.\n\nCan you confirm the payment date?\n\nThanks,\nAva Chen\nNorthline Studio",
      folder: "inbox",
      receivedAt: daysAgo(0, 8),
      readAt: null,
      tone: "formal",
      draftStatus: "draft",
    },
    {
      fromName: "Luis Ortega",
      fromEmail: "luis@harbor.example",
      subject: "Thursday product review",
      body: "Jordan,\n\nThe product review is on the calendar for Thursday at 2:00. I need a quieter room if we walk the backlog.\n\nCan we move the meeting to 3pm?\n\nLuis",
      folder: "inbox",
      receivedAt: daysAgo(0, 10),
      readAt: null,
    },
    {
      fromName: "Field Notes",
      fromEmail: "editors@fieldnotes.example",
      subject: "Weekly dispatch: quiet tools for a loud inbox",
      body: "This week: a short essay on labeling mail before you answer it, plus three desk habits from the studio.\n\nYou are receiving this newsletter because you asked for the dispatch.\n\nWant the longer essay on labeling?\n\nUnsubscribe by replying with that word and we will take you off the list.",
      folder: "inbox",
      receivedAt: daysAgo(1, 7),
      readAt: null,
    },
    {
      fromName: "Priya Shah",
      fromEmail: "priya.shah@client.example",
      subject: "Need the signed copy before the deadline",
      body: "Jordan,\n\nThis is urgent. The client board meets in the morning and they will not review an unsigned pack.\n\nCan you send the signed copy today?\n\nPriya Shah",
      folder: "inbox",
      receivedAt: daysAgo(0, 7),
      readAt: null,
      tone: "brief",
      draftStatus: "draft",
    },
    {
      fromName: "Sam Hale",
      fromEmail: "sam.hale@family.example",
      subject: "Sunday family supper",
      body: "Hey,\n\nWe are doing family supper on Sunday after the market. Nothing formal.\n\nAre you bringing the salad?\n\nSam",
      folder: "inbox",
      receivedAt: daysAgo(1, 18),
      readAt: null,
      tone: "friendly",
      draftStatus: "draft",
    },
    {
      fromName: "Casey Moss",
      fromEmail: "casey@studio.example",
      subject: "Coffee this week",
      body: "I will be near the studio after lunch. No agenda, just a catch-up if you are free.",
      folder: "inbox",
      receivedAt: daysAgo(2, 11),
      readAt: null,
    },
    {
      fromName: "Robin Ibarra",
      fromEmail: "robin@studio.example",
      subject: "Hold Thursday morning",
      body: "Could you hold Thursday morning on the calendar until I confirm the room?",
      folder: "snoozed",
      receivedAt: daysAgo(1, 15),
      readAt: daysAgo(1, 16),
      snoozeUntil: (() => {
        const until = new Date();
        until.setDate(until.getDate() + 1);
        until.setHours(8, 0, 0, 0);
        return until;
      })(),
    },
    {
      fromName: "Field Notes",
      fromEmail: "editors@fieldnotes.example",
      subject: "Last month's dispatch",
      body: "Last month's newsletter covered quiet tools for a shared inbox. Unsubscribe anytime if the notes are no longer useful.",
      folder: "archive",
      receivedAt: daysAgo(20, 8),
      readAt: daysAgo(18, 9),
    },
    {
      fromName: "Northline Billing",
      fromEmail: "billing@northline.example",
      subject: "Receipt for the workshop deposit",
      body: "Jordan, the receipt for the workshop deposit is $640. This note is only the record, with no further question.",
      folder: "archive",
      receivedAt: daysAgo(6, 13),
      readAt: daysAgo(6, 14),
      tone: "formal",
      draftStatus: "approved",
    },
  ];

  for (const sample of samples) {
    const match = matchRules(sample.subject, sample.body, rules);
    const message = await prisma.mailMessage.create({
      data: {
        fromName: sample.fromName,
        fromEmail: sample.fromEmail,
        subject: sample.subject,
        body: sample.body,
        folder: sample.folder,
        label: match.label,
        priority: match.priority,
        receivedAt: sample.receivedAt,
        readAt: sample.readAt,
        snoozeUntil: sample.snoozeUntil ?? null,
        userId: user.id,
      },
    });
    if (sample.tone && sample.draftStatus) {
      const reply = buildReply({
        fromName: sample.fromName,
        subject: sample.subject,
        body: sample.body,
        tone: sample.tone,
        senderName: user.name,
        senderTitle: user.title,
        signature: user.signature,
      });
      await prisma.replyDraft.create({
        data: { messageId: message.id, body: reply, tone: sample.tone, status: sample.draftStatus },
      });
      if (sample.draftStatus === "approved") {
        await prisma.mailMessage.create({
          data: {
            fromName: user.name,
            fromEmail: user.email,
            subject: `Re: ${sample.subject}`,
            body: reply,
            folder: "sent",
            priority: "normal",
            label: match.label,
            receivedAt: daysAgo(6, 15),
            readAt: daysAgo(6, 15),
            userId: user.id,
          },
        });
      }
    }
  }

  await prisma.setting.createMany({
    data: [
      { key: "autoTriageEnabled", value: "true" },
      { key: "autoDraftEnabled", value: "true" },
      { key: "siteName", value: "Lumen Desk" },
      { key: "supportEmail", value: "hello@mailagent.test" },
      { key: "defaultTone", value: "formal" },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "sort-the-mail-before-you-answer",
        title: "Sort the mail before you answer it",
        excerpt: "A keyword on the letter is enough to decide which pile it belongs in, and which pile can wait.",
        authorName: "Lumen Desk",
        published: true,
        publishedAt: daysAgo(12, 9),
        content: `The overflow is not a character flaw. It is a pile with no edges. A deadline, an invoice, a meeting move, a newsletter, and a family note can arrive before lunch, and the instinct is to answer the top one because it is on top.

## Give the letter a pile first

Lumen Desk reads the subject and the body for keywords you keep yourself. Invoice and payment land in finance. Meeting and calendar land in scheduling. Deadline, urgent, and asap land in urgent, and that priority beats a softer match in the same letter. Unsubscribe and newsletter stay low, which is the point of a newsletter pile: you can see it without letting it set the morning.

## Leave a rule dark when it is noisy

The inactive rule for “fyi” is there on purpose. A word that shows up in everything should not decide a label. Turn a rule off and the next paste ignores it. The MAIL_TRIAGE job uses the same list, so a later sync does not invent a second opinion.

## Answer after the pile is honest

Once the label is right, the draft has a smaller job. It greets the sender, answers the first question in the letter, and signs your name. Sorting is what keeps that answer from being written for the wrong letter.`,
      },
      {
        slug: "answer-the-question-on-the-page",
        title: "Answer the question on the page",
        excerpt: "Most replies stall because they thank the sender and never touch the sentence that ended with a question mark.",
        authorName: "Lumen Desk",
        published: true,
        publishedAt: daysAgo(4, 9),
        content: `Open ten sent replies from a busy week and count how many repeat the subject, offer to circle back, and never say yes or no. The sender already wrote the question. The reply’s job is to meet it.

## Take the first question, not every question

Lumen Desk splits the pasted body into sentences and stops at the first one that contains a question mark. “Can you confirm the payment date?” is a different letter from “Can we move the meeting to 3pm?” The draft quotes that sentence so you can see what it thinks you are answering, then adds a direct line. A yes/no question gets a yes and a promise to confirm. A when, where, or who question gets the matching commitment. If the letter has no question, the draft acknowledges the subject instead of inventing one.

## Tone is a sign-off, not a costume

Formal writes “Dear” and “Sincerely,” and adds your title. Friendly writes “Hi” and “Warmly.” Brief uses the sender’s name, a short answer, and “Thanks.” You can edit the body before you approve. Approving does not send mail through a provider. It files a copy in Sent with the subject prefixed Re:, which is the record that you accepted the wording.

Read the quote of the question before you approve. If the first question mark was a courtesy and the real ask came later, fix the paragraph. The template is there so the first draft is already about the letter, not about having a draft.`,
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Elena Voss",
        role: "Operations lead",
        company: "Northline Studio",
        quote: "Invoice mail used to sit under newsletters until Friday. The finance pile is the first thing I open, and the draft already quotes the payment question.",
      },
      {
        name: "Marcus Adeyemi",
        role: "Executive assistant",
        company: "Harbor & Co.",
        quote: "I paste the letter, check the label, and only then touch the wording. Snooze until morning is how Thursday’s meeting request survives a Wednesday full of newsletters.",
      },
      {
        name: "Priya Raman",
        role: "Practice manager",
        company: "Field & Birch",
        quote: "Staff can fix a rule without being able to delete a person. That split is what let us share the studio without sharing the keys to the accounts.",
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Desk",
        priceCents: 0,
        interval: "month",
        description: "One person, pasted mail, rules, and drafts.",
        features: JSON.stringify([
          "Paste letters into an inbox",
          "Keyword labels and priorities",
          "Draft, snooze, and archive",
          "Personal settings and notices",
        ]),
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Practice",
        priceCents: 1800,
        interval: "month",
        description: "A shared desk for a principal and an assistant.",
        features: JSON.stringify([
          "Everything in Desk",
          "Staff seat for the studio",
          "Shared rules and audit history",
          "CSV export of the mail table",
        ]),
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Chambers",
        priceCents: 4900,
        interval: "month",
        description: "The admin desk: roles, jobs, and the journal.",
        features: JSON.stringify([
          "Everything in Practice",
          "Role and permission editing",
          "MAIL_TRIAGE queue and feature flags",
          "Journal, pricing, and contact review",
        ]),
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.create({
    data: {
      filename: "mark.svg",
      url: "/brand/mark.svg",
      mimeType: "image/svg+xml",
      alt: "Lumen Desk mark, a letter L and a copper lamp",
    },
  });

  await prisma.contactMessage.create({
    data: {
      name: "Nora Ellison",
      email: "nora@harbor.example",
      subject: "Staff seat for a two-person practice",
      message:
        "We are a principal and one assistant. I want to confirm that staff can edit rules and drafts but cannot delete the principal’s account. If that matches Practice, we will register on the free desk first.",
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: user.id,
        title: "Urgent mail is on the desk",
        body: "Priya Shah: Need the signed copy before the deadline",
      },
      {
        userId: admin.id,
        title: "New contact note",
        body: "Nora Ellison: Staff seat for a two-person practice",
      },
      {
        userId: staff.id,
        title: "Queue is ready",
        body: "A MAIL_TRIAGE job is waiting. Process it from the studio or with npm run jobs.",
        read: true,
      },
    ],
  });

  await prisma.job.createMany({
    data: [
      {
        type: "MAIL_TRIAGE",
        payload: JSON.stringify({ scope: "inbox", note: "seed history" }),
        status: "completed",
        attempts: 1,
        result: "Labeled the seeded inbox and left open drafts in place.",
        createdAt: daysAgo(1, 6),
      },
      {
        type: "MAIL_TRIAGE",
        payload: JSON.stringify({ scope: "inbox" }),
        status: "pending",
        attempts: 0,
        result: "",
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      { userId: admin.id, action: "seed", entity: "System", meta: JSON.stringify({ accounts: 3, rules: ruleRows.length }) },
      { userId: user.id, action: "create", entity: "MailMessage", meta: JSON.stringify({ source: "seed" }) },
      { userId: null, action: "create", entity: "ContactMessage", meta: JSON.stringify({ email: "nora@harbor.example" }) },
    ],
  });

  console.log("Seeded Lumen Desk.");
  console.log("admin@mailagent.test / Admin12345!");
  console.log("staff@mailagent.test / Staff12345!");
  console.log("user@mailagent.test / User12345!");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
