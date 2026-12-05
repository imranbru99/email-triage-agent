"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { guard, hasPermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { buildReply } from "@/lib/draft";
import { getFlags, getSetting, asTone } from "@/lib/flags";
import { matchRules } from "@/lib/triage";
import { FOLDERS, LABELS, PRIORITIES, TONES, oneOf, type Tone } from "@/lib/constants";
import type { ActionState } from "@/lib/types";
import { field, isEmail, singleLine } from "@/lib/validators";

async function ownMessage(userId: string, id: string) {
  return prisma.mailMessage.findFirst({ where: { id, userId }, include: { drafts: true } });
}

export async function createMessage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("messages.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Sign in to continue." };
  const user = gate.user;
  const fromName = singleLine(formData, "fromName", 120);
  const fromEmail = singleLine(formData, "fromEmail", 200).toLowerCase();
  const subject = singleLine(formData, "subject", 200);
  const body = field(formData, "body", 20000);
  if (fromName.length < 2) return { ok: false, error: "Add the sender name." };
  if (!isEmail(fromEmail)) return { ok: false, error: "Add a valid sender email." };
  if (subject.length < 2) return { ok: false, error: "Add a subject." };
  if (body.length < 2) return { ok: false, error: "Paste the letter." };

  const flags = await getFlags();
  const rules = await prisma.triageRule.findMany();
  let label: string = oneOf(field(formData, "label", 40), LABELS, "personal");
  let priority: string = oneOf(field(formData, "priority", 40), PRIORITIES, "normal");
  let keyword: string | null = null;
  if (flags.autoTriageEnabled) {
    const match = matchRules(subject, body, rules);
    label = match.label;
    priority = match.priority;
    keyword = match.keyword;
  }

  const receivedRaw = field(formData, "receivedAt", 40);
  const receivedAt = receivedRaw ? new Date(receivedRaw) : new Date();
  const message = await prisma.mailMessage.create({
    data: {
      fromName,
      fromEmail,
      subject,
      body,
      folder: "inbox",
      label,
      priority,
      receivedAt: Number.isNaN(receivedAt.getTime()) ? new Date() : receivedAt,
      userId: user.id,
    },
  });

  if (flags.autoDraftEnabled) {
    const tone = asTone(await getSetting("defaultTone", "formal"));
    await prisma.replyDraft.create({
      data: {
        messageId: message.id,
        tone,
        status: "draft",
        body: buildReply({
          fromName,
          subject,
          body,
          tone,
          senderName: user.name,
          senderTitle: user.title,
          signature: user.signature,
        }),
      },
    });
  }

  if (priority === "urgent" || label === "urgent") {
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Urgent mail is on the desk",
        body: `${fromName}: ${subject}`,
      },
    });
  }

  await writeAudit({
    userId: user.id,
    action: "create",
    entity: "MailMessage",
    entityId: message.id,
    meta: { label, priority, keyword, autoTriage: flags.autoTriageEnabled, autoDraft: flags.autoDraftEnabled },
  });
  redirect(`/inbox/${message.id}`);
}

export async function moveMessage(formData: FormData) {
  const gate = await guard("messages.write");
  if (!gate.user) redirect("/login");
  const id = field(formData, "id", 80);
  const folder = oneOf(field(formData, "folder", 20), FOLDERS, "inbox");
  const message = await ownMessage(gate.user.id, id);
  if (!message) redirect("/inbox?error=That+letter+is+not+on+your+desk");
  const snoozeUntil = folder === "snoozed" ? nextMorning() : null;
  await prisma.mailMessage.update({ where: { id }, data: { folder, snoozeUntil } });
  await writeAudit({
    userId: gate.user.id,
    action: folder,
    entity: "MailMessage",
    entityId: id,
    meta: { folder },
  });
  redirect(`/inbox/${id}`);
}

function nextMorning() {
  const until = new Date();
  until.setDate(until.getDate() + 1);
  until.setHours(8, 0, 0, 0);
  return until;
}

export async function generateDraft(formData: FormData) {
  const gate = await guard("drafts.write");
  if (!gate.user) redirect("/login");
  const messageId = field(formData, "messageId", 80);
  const tone = oneOf(field(formData, "tone", 20), TONES, "formal") as Tone;
  const message = await ownMessage(gate.user.id, messageId);
  if (!message) redirect("/inbox?error=That+letter+is+not+on+your+desk");
  const draft = await prisma.replyDraft.create({
    data: {
      messageId,
      tone,
      status: "draft",
      body: buildReply({
        fromName: message.fromName,
        subject: message.subject,
        body: message.body,
        tone,
        senderName: gate.user.name,
        senderTitle: gate.user.title,
        signature: gate.user.signature,
      }),
    },
  });
  await writeAudit({ userId: gate.user.id, action: "draft", entity: "ReplyDraft", entityId: draft.id, meta: { tone } });
  redirect(`/inbox/${messageId}`);
}

export async function updateDraft(formData: FormData) {
  const gate = await guard("drafts.write");
  if (!gate.user) redirect("/login");
  const id = field(formData, "id", 80);
  const body = field(formData, "body", 20000);
  const tone = oneOf(field(formData, "tone", 20), TONES, "formal");
  if (body.length < 2) redirect(`/drafts?error=The+draft+needs+a+body`);
  const draft = await prisma.replyDraft.findFirst({
    where: { id, message: { userId: gate.user.id }, status: "draft" },
  });
  if (!draft) redirect("/drafts?error=That+draft+is+closed");
  await prisma.replyDraft.update({ where: { id }, data: { body, tone } });
  await writeAudit({ userId: gate.user.id, action: "update", entity: "ReplyDraft", entityId: id });
  redirect(`/inbox/${draft.messageId}`);
}

export async function approveDraft(formData: FormData) {
  const gate = await guard("drafts.approve");
  if (!gate.user) redirect("/login");
  const id = field(formData, "id", 80);
  const draft = await prisma.replyDraft.findFirst({
    where: { id, status: "draft", message: { userId: gate.user.id } },
    include: { message: true },
  });
  if (!draft) redirect("/drafts?error=That+draft+cannot+be+approved");
  const subject = draft.message.subject.startsWith("Re:") ? draft.message.subject : `Re: ${draft.message.subject}`;
  await prisma.$transaction([
    prisma.replyDraft.update({ where: { id }, data: { status: "approved" } }),
    prisma.mailMessage.create({
      data: {
        fromName: gate.user.name,
        fromEmail: gate.user.email,
        subject,
        body: draft.body,
        folder: "sent",
        priority: "normal",
        label: draft.message.label,
        receivedAt: new Date(),
        readAt: new Date(),
        userId: gate.user.id,
      },
    }),
    prisma.notification.create({
      data: {
        userId: gate.user.id,
        title: "Reply filed in Sent",
        body: subject,
      },
    }),
  ]);
  await writeAudit({ userId: gate.user.id, action: "approve", entity: "ReplyDraft", entityId: id, meta: { subject } });
  redirect("/inbox?folder=sent&message=Reply+filed+in+Sent");
}

export async function discardDraft(formData: FormData) {
  const gate = await guard("drafts.write");
  if (!gate.user) redirect("/login");
  const id = field(formData, "id", 80);
  const draft = await prisma.replyDraft.findFirst({
    where: { id, status: "draft", message: { userId: gate.user.id } },
  });
  if (!draft) redirect("/drafts?error=That+draft+is+already+closed");
  await prisma.replyDraft.update({ where: { id }, data: { status: "discarded" } });
  await writeAudit({ userId: gate.user.id, action: "discard", entity: "ReplyDraft", entityId: id });
  redirect(`/inbox/${draft.messageId}`);
}

export async function retuneMessage(formData: FormData) {
  const gate = await guard("messages.write");
  if (!gate.user) redirect("/login");
  if (!hasPermission(gate.user, "messages.write")) redirect("/inbox");
  const id = field(formData, "id", 80);
  const message = await ownMessage(gate.user.id, id);
  if (!message) redirect("/inbox");
  const rules = await prisma.triageRule.findMany();
  const match = matchRules(message.subject, message.body, rules);
  await prisma.mailMessage.update({
    where: { id },
    data: { label: match.label, priority: match.priority },
  });
  await writeAudit({
    userId: gate.user.id,
    action: "triage",
    entity: "MailMessage",
    entityId: id,
    meta: match,
  });
  redirect(`/inbox/${id}`);
}
