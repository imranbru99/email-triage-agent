"use server";

import { prisma } from "@/lib/prisma";
import { writeAudit } from "@/lib/audit";
import type { ActionState } from "@/lib/types";
import { field, isEmail, singleLine } from "@/lib/validators";

export async function sendContact(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = singleLine(formData, "name", 120);
  const email = singleLine(formData, "email", 200).toLowerCase();
  const subject = singleLine(formData, "subject", 200);
  const message = field(formData, "message", 5000);
  if (name.length < 2) return { ok: false, error: "Add your name." };
  if (!isEmail(email)) return { ok: false, error: "Add a valid email so we can reply." };
  if (subject.length < 2) return { ok: false, error: "Add a subject." };
  if (message.length < 10) return { ok: false, error: "Write a note of at least a sentence." };

  const saved = await prisma.contactMessage.create({ data: { name, email, subject, message } });
  const admins = await prisma.user.findMany({ where: { role: { name: "ADMIN" } }, select: { id: true } });
  if (admins.length) {
    await prisma.notification.createMany({
      data: admins.map((admin) => ({
        userId: admin.id,
        title: "New contact note",
        body: `${name}: ${subject}`,
      })),
    });
  }
  await writeAudit({ action: "create", entity: "ContactMessage", entityId: saved.id, meta: { email, subject } });
  return { ok: true, message: "Your note is saved. We reply to the email you entered." };
}
