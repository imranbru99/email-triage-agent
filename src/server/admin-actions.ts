"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { guard } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { enqueueMailTriage, processPendingJobs } from "@/lib/jobs";
import {
  DRAFT_STATUSES,
  FOLDERS,
  LABELS,
  PERMISSIONS,
  PRIORITIES,
  THEMES,
  TONES,
  oneOf,
} from "@/lib/constants";
import type { ActionState } from "@/lib/types";
import { field, isEmail, isSlug, singleLine } from "@/lib/validators";

function back(path: string, error: string): never {
  redirect(`${path}?error=${encodeURIComponent(error)}`);
}

export async function saveRule(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("rules.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Forbidden" };
  const id = field(formData, "id", 80);
  const keyword = singleLine(formData, "keyword", 80).toLowerCase();
  const label = oneOf(field(formData, "label", 40), LABELS, "personal");
  const priority = oneOf(field(formData, "priority", 40), PRIORITIES, "normal");
  const active = formData.get("active") === "on";
  if (keyword.length < 2) return { ok: false, error: "A keyword needs at least two characters." };
  try {
    if (id) {
      await prisma.triageRule.update({ where: { id }, data: { keyword, label, priority, active } });
      await writeAudit({ userId: gate.user.id, action: "update", entity: "TriageRule", entityId: id, meta: { keyword, label, priority, active } });
    } else {
      const created = await prisma.triageRule.create({ data: { keyword, label, priority, active } });
      await writeAudit({ userId: gate.user.id, action: "create", entity: "TriageRule", entityId: created.id, meta: { keyword } });
    }
  } catch {
    return { ok: false, error: "That keyword is already on a rule." };
  }
  redirect("/admin/rules");
}

export async function deleteRule(formData: FormData) {
  const gate = await guard("rules.write");
  if (!gate.user) back("/admin/rules", "You cannot edit rules.");
  const id = field(formData, "id", 80);
  await prisma.triageRule.delete({ where: { id } });
  await writeAudit({ userId: gate.user.id, action: "delete", entity: "TriageRule", entityId: id });
  redirect("/admin/rules");
}

export async function saveMessage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("messages.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Forbidden" };
  const id = field(formData, "id", 80);
  const fromName = singleLine(formData, "fromName", 120);
  const fromEmail = singleLine(formData, "fromEmail", 200).toLowerCase();
  const subject = singleLine(formData, "subject", 200);
  const body = field(formData, "body", 20000);
  const folder = oneOf(field(formData, "folder", 20), FOLDERS, "inbox");
  const label = oneOf(field(formData, "label", 40), LABELS, "personal");
  const priority = oneOf(field(formData, "priority", 40), PRIORITIES, "normal");
  if (!id || fromName.length < 2 || !isEmail(fromEmail) || subject.length < 2 || body.length < 2) {
    return { ok: false, error: "Check the sender, subject, and body." };
  }
  await prisma.mailMessage.update({
    where: { id },
    data: { fromName, fromEmail, subject, body, folder, label, priority, snoozeUntil: folder === "snoozed" ? undefined : null },
  });
  await writeAudit({ userId: gate.user.id, action: "update", entity: "MailMessage", entityId: id });
  redirect(`/admin/messages/${id}`);
}

export async function deleteMessage(formData: FormData) {
  const gate = await guard("messages.delete");
  if (!gate.user) back("/admin/messages", "You cannot delete messages.");
  const id = field(formData, "id", 80);
  await prisma.mailMessage.delete({ where: { id } });
  await writeAudit({ userId: gate.user.id, action: "delete", entity: "MailMessage", entityId: id });
  redirect("/admin/messages");
}

export async function saveDraftAdmin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("drafts.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Forbidden" };
  const id = field(formData, "id", 80);
  const body = field(formData, "body", 20000);
  const tone = oneOf(field(formData, "tone", 20), TONES, "formal");
  const status = oneOf(field(formData, "status", 20), DRAFT_STATUSES, "draft");
  if (!id || body.length < 2) return { ok: false, error: "The draft needs a body." };
  await prisma.replyDraft.update({ where: { id }, data: { body, tone, status } });
  await writeAudit({ userId: gate.user.id, action: "update", entity: "ReplyDraft", entityId: id, meta: { status, tone } });
  redirect(`/admin/drafts/${id}`);
}

export async function deleteDraftAdmin(formData: FormData) {
  const gate = await guard("drafts.write");
  if (!gate.user) back("/admin/drafts", "You cannot edit drafts.");
  const id = field(formData, "id", 80);
  await prisma.replyDraft.delete({ where: { id } });
  await writeAudit({ userId: gate.user.id, action: "delete", entity: "ReplyDraft", entityId: id });
  redirect("/admin/drafts");
}

export async function createUserAdmin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("users.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Forbidden" };
  const name = singleLine(formData, "name", 120);
  const email = singleLine(formData, "email", 200).toLowerCase();
  const password = field(formData, "password", 200);
  const title = singleLine(formData, "title", 120);
  const roleId = field(formData, "roleId", 80);
  if (name.length < 2 || !isEmail(email) || password.length < 8 || !roleId) {
    return { ok: false, error: "Name, email, role, and a password of 8 or more characters are required." };
  }
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { ok: false, error: "Choose a real role." };
  if (role.name === "ADMIN" && gate.user.role.name !== "ADMIN") {
    return { ok: false, error: "Only an admin can create an admin account." };
  }
  try {
    const created = await prisma.user.create({
      data: { name, email, title, roleId, passwordHash: await bcrypt.hash(password, 10) },
    });
    await writeAudit({ userId: gate.user.id, action: "create", entity: "User", entityId: created.id, meta: { email, role: role.name } });
  } catch {
    return { ok: false, error: "That email is already in use." };
  }
  redirect("/admin/users");
}

export async function updateUserAdmin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("users.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Forbidden" };
  const id = field(formData, "id", 80);
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) return { ok: false, error: "That account is gone." };
  if (gate.user.role.name !== "ADMIN" && existing.role.name === "ADMIN") {
    return { ok: false, error: "Staff cannot edit an admin account." };
  }
  const name = singleLine(formData, "name", 120);
  const email = singleLine(formData, "email", 200).toLowerCase();
  const title = singleLine(formData, "title", 120);
  const signature = field(formData, "signature", 400);
  const theme = oneOf(field(formData, "theme", 20), THEMES, existing.theme);
  const password = field(formData, "password", 200);
  if (name.length < 2 || !isEmail(email)) return { ok: false, error: "Check the name and email." };
  if (password && password.length < 8) return { ok: false, error: "A replacement password needs at least 8 characters." };

  let roleId = existing.roleId;
  if (gate.user.role.name === "ADMIN") {
    const requested = field(formData, "roleId", 80);
    if (requested) {
      const role = await prisma.role.findUnique({ where: { id: requested } });
      if (!role) return { ok: false, error: "Choose a real role." };
      if (existing.role.name === "ADMIN" && role.name !== "ADMIN") {
        const admins = await prisma.user.count({ where: { role: { name: "ADMIN" } } });
        if (admins <= 1) return { ok: false, error: "Keep at least one admin on the desk." };
      }
      roleId = role.id;
    }
  }

  try {
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        title,
        signature,
        theme,
        roleId,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
    });
  } catch {
    return { ok: false, error: "That email is already in use." };
  }
  await writeAudit({ userId: gate.user.id, action: "update", entity: "User", entityId: id });
  redirect(`/admin/users/${id}`);
}

export async function deleteUserAdmin(formData: FormData) {
  const gate = await guard("users.delete");
  if (!gate.user) back("/admin/users", "Staff cannot delete users.");
  const id = field(formData, "id", 80);
  if (id === gate.user.id) back("/admin/users", "You cannot delete your own account.");
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) redirect("/admin/users");
  if (existing.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" } } });
    if (admins <= 1) back("/admin/users", "Keep at least one admin on the desk.");
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit({ userId: gate.user.id, action: "delete", entity: "User", entityId: id, meta: { email: existing.email } });
  redirect("/admin/users");
}

export async function saveRole(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("roles.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Only an admin can edit roles." };
  const id = field(formData, "id", 80);
  const description = field(formData, "description", 400);
  const selected = formData.getAll("permissions").map((value) => String(value));
  const known = new Set(PERMISSIONS.map((item) => item.key));
  const keys = selected.filter((key) => known.has(key));
  if (description.length < 2) return { ok: false, error: "Add a short description." };

  if (!id) {
    const name = singleLine(formData, "name", 40).toUpperCase().replace(/[^A-Z0-9_]/g, "");
    if (name.length < 2) return { ok: false, error: "Role names use letters, for example EDITOR." };
    const permissions = await prisma.permission.findMany({ where: { key: { in: keys } } });
    try {
      const created = await prisma.role.create({
        data: {
          name,
          description,
          system: false,
          permissions: { create: permissions.map((permission) => ({ permissionId: permission.id })) },
        },
      });
      await writeAudit({ userId: gate.user.id, action: "create", entity: "Role", entityId: created.id, meta: { name } });
    } catch {
      return { ok: false, error: "That role name already exists." };
    }
    redirect("/admin/roles");
  }

  const current = await prisma.role.findUnique({ where: { id } });
  if (!current) return { ok: false, error: "That role is gone." };
  if (current.name === "ADMIN" && (!keys.includes("roles.write") || !keys.includes("users.delete"))) {
    return { ok: false, error: "The admin role must keep roles.write and users.delete." };
  }
  const permissions = await prisma.permission.findMany({ where: { key: { in: keys } } });
  await prisma.role.update({ where: { id }, data: { description } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
  }
  await writeAudit({ userId: gate.user.id, action: "update", entity: "Role", entityId: id, meta: { keys } });
  redirect("/admin/roles");
}

export async function deleteRole(formData: FormData) {
  const gate = await guard("roles.write");
  if (!gate.user) back("/admin/roles", "Only an admin can edit roles.");
  const id = field(formData, "id", 80);
  const role = await prisma.role.findUnique({ where: { id }, include: { _count: { select: { users: true } } } });
  if (!role) redirect("/admin/roles");
  if (role.system) back("/admin/roles", "System roles stay in place.");
  if (role._count.users > 0) back("/admin/roles", "Move people off this role before deleting it.");
  await prisma.role.delete({ where: { id } });
  await writeAudit({ userId: gate.user.id, action: "delete", entity: "Role", entityId: id, meta: { name: role.name } });
  redirect("/admin/roles");
}

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("settings.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Forbidden" };
  const pairs: [string, string][] = [
    ["autoTriageEnabled", formData.get("autoTriageEnabled") === "on" ? "true" : "false"],
    ["autoDraftEnabled", formData.get("autoDraftEnabled") === "on" ? "true" : "false"],
    ["siteName", singleLine(formData, "siteName", 80) || "Lumen Desk"],
    ["supportEmail", singleLine(formData, "supportEmail", 200).toLowerCase()],
    ["defaultTone", oneOf(field(formData, "defaultTone", 20), TONES, "formal")],
  ];
  if (!isEmail(pairs[3][1])) return { ok: false, error: "Support email must be a valid address." };
  for (const [key, value] of pairs) {
    await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  const extraKey = singleLine(formData, "extraKey", 80);
  const extraValue = field(formData, "extraValue", 2000);
  if (extraKey) {
    await prisma.setting.upsert({ where: { key: extraKey }, update: { value: extraValue }, create: { key: extraKey, value: extraValue } });
  }
  await writeAudit({ userId: gate.user.id, action: "update", entity: "Setting", meta: { keys: pairs.map((pair) => pair[0]) } });
  return { ok: true, message: "Settings saved. New letters follow the flags immediately." };
}

export async function enqueueTriage() {
  const gate = await guard("jobs.write");
  if (!gate.user) back("/admin/jobs", "You cannot enqueue jobs.");
  await enqueueMailTriage(gate.user.id, { scope: "inbox" });
  redirect("/admin/jobs?message=MAIL_TRIAGE+is+on+the+queue");
}

export async function runJobsNow() {
  const gate = await guard("jobs.write");
  if (!gate.user) back("/admin/jobs", "You cannot run jobs.");
  const outcome = await processPendingJobs();
  await writeAudit({
    userId: gate.user.id,
    action: "process",
    entity: "Job",
    meta: { count: outcome.count },
  });
  const summary = outcome.count === 0 ? "No pending jobs." : outcome.summaries.join(" ");
  redirect(`/admin/jobs?message=${encodeURIComponent(summary)}`);
}

export async function retryJob(formData: FormData) {
  const gate = await guard("jobs.write");
  if (!gate.user) back("/admin/jobs", "You cannot retry jobs.");
  const id = field(formData, "id", 80);
  await prisma.job.update({ where: { id }, data: { status: "pending", lastError: "" } });
  await writeAudit({ userId: gate.user.id, action: "retry", entity: "Job", entityId: id });
  redirect("/admin/jobs");
}

export async function savePost(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("blog.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Forbidden" };
  const id = field(formData, "id", 80);
  const title = singleLine(formData, "title", 160);
  const slug = singleLine(formData, "slug", 80).toLowerCase();
  const excerpt = field(formData, "excerpt", 300);
  const content = field(formData, "content", 20000);
  const authorName = singleLine(formData, "authorName", 120);
  const published = formData.get("published") === "on";
  if (title.length < 4 || !isSlug(slug) || excerpt.length < 10 || content.length < 20 || authorName.length < 2) {
    return { ok: false, error: "Title, slug, excerpt, author, and a real body are required. Slugs use lowercase words and hyphens." };
  }
  try {
    if (id) {
      await prisma.blogPost.update({
        where: { id },
        data: { title, slug, excerpt, content, authorName, published, publishedAt: published ? new Date() : undefined },
      });
      await writeAudit({ userId: gate.user.id, action: "update", entity: "BlogPost", entityId: id });
    } else {
      const created = await prisma.blogPost.create({
        data: { title, slug, excerpt, content, authorName, published },
      });
      await writeAudit({ userId: gate.user.id, action: "create", entity: "BlogPost", entityId: created.id });
    }
  } catch {
    return { ok: false, error: "That slug is already used." };
  }
  redirect("/admin/blog");
}

export async function deletePost(formData: FormData) {
  const gate = await guard("blog.write");
  if (!gate.user) back("/admin/blog", "You cannot edit the journal.");
  const id = field(formData, "id", 80);
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit({ userId: gate.user.id, action: "delete", entity: "BlogPost", entityId: id });
  redirect("/admin/blog");
}

export async function createNotificationAdmin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("notifications.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Forbidden" };
  const userId = field(formData, "userId", 80);
  const title = singleLine(formData, "title", 140);
  const body = field(formData, "body", 1000);
  if (!userId || title.length < 2 || body.length < 2) return { ok: false, error: "Choose a person and write the notice." };
  const created = await prisma.notification.create({ data: { userId, title, body } });
  await writeAudit({ userId: gate.user.id, action: "create", entity: "Notification", entityId: created.id });
  redirect("/admin/notifications");
}

export async function deleteNotification(formData: FormData) {
  const gate = await guard("notifications.write");
  if (!gate.user) back("/admin/notifications", "You cannot edit notices.");
  const id = field(formData, "id", 80);
  await prisma.notification.delete({ where: { id } });
  await writeAudit({ userId: gate.user.id, action: "delete", entity: "Notification", entityId: id });
  redirect("/admin/notifications");
}

export async function deleteContact(formData: FormData) {
  const gate = await guard("contacts.read");
  if (!gate.user) back("/admin/contacts", "You cannot review contacts.");
  const id = field(formData, "id", 80);
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit({ userId: gate.user.id, action: "delete", entity: "ContactMessage", entityId: id });
  redirect("/admin/contacts");
}

export async function saveTestimonial(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("testimonials.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Forbidden" };
  const id = field(formData, "id", 80);
  const name = singleLine(formData, "name", 120);
  const role = singleLine(formData, "role", 120);
  const company = singleLine(formData, "company", 120);
  const quote = field(formData, "quote", 600);
  if (name.length < 2 || role.length < 2 || company.length < 2 || quote.length < 12) {
    return { ok: false, error: "Name, role, company, and a full quote are required." };
  }
  if (id) {
    await prisma.testimonial.update({ where: { id }, data: { name, role, company, quote } });
    await writeAudit({ userId: gate.user.id, action: "update", entity: "Testimonial", entityId: id });
  } else {
    const created = await prisma.testimonial.create({ data: { name, role, company, quote } });
    await writeAudit({ userId: gate.user.id, action: "create", entity: "Testimonial", entityId: created.id });
  }
  redirect("/admin/testimonials");
}

export async function deleteTestimonial(formData: FormData) {
  const gate = await guard("testimonials.write");
  if (!gate.user) back("/admin/testimonials", "You cannot edit stories.");
  const id = field(formData, "id", 80);
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit({ userId: gate.user.id, action: "delete", entity: "Testimonial", entityId: id });
  redirect("/admin/testimonials");
}

export async function savePlan(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("pricing.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Forbidden" };
  const id = field(formData, "id", 80);
  const name = singleLine(formData, "name", 80);
  const price = Number(field(formData, "priceCents", 10));
  const description = field(formData, "description", 400);
  const features = field(formData, "features", 2000)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const highlighted = formData.get("highlighted") === "on";
  const sortOrder = Number(field(formData, "sortOrder", 4) || "0");
  if (!id || name.length < 2 || !Number.isFinite(price) || price < 0 || description.length < 8 || features.length === 0) {
    return { ok: false, error: "Name, price in cents, description, and at least one feature are required." };
  }
  await prisma.pricingPlan.update({
    where: { id },
    data: {
      name,
      priceCents: Math.round(price),
      description,
      features: JSON.stringify(features),
      highlighted,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
    },
  });
  await writeAudit({ userId: gate.user.id, action: "update", entity: "PricingPlan", entityId: id });
  redirect("/admin/pricing");
}

export async function saveMedia(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const gate = await guard("media.write");
  if (!gate.user) return { ok: false, error: gate.error ?? "Forbidden" };
  const filename = singleLine(formData, "filename", 160);
  const url = singleLine(formData, "url", 300);
  const mimeType = singleLine(formData, "mimeType", 80) || "image/svg+xml";
  const alt = singleLine(formData, "alt", 200);
  if (filename.length < 2 || !url.startsWith("/")) {
    return { ok: false, error: "Add a filename and a site path that starts with /." };
  }
  const created = await prisma.mediaAsset.create({ data: { filename, url, mimeType, alt } });
  await writeAudit({ userId: gate.user.id, action: "create", entity: "MediaAsset", entityId: created.id });
  redirect("/admin/media");
}

export async function deleteMedia(formData: FormData) {
  const gate = await guard("media.write");
  if (!gate.user) back("/admin/media", "You cannot edit media.");
  const id = field(formData, "id", 80);
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit({ userId: gate.user.id, action: "delete", entity: "MediaAsset", entityId: id });
  redirect("/admin/media");
}
