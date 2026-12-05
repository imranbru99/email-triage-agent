import { prisma } from "./prisma";
import { writeAudit } from "./audit";
import { getFlags, getSetting, asTone } from "./flags";
import { matchRules } from "./triage";
import { buildReply } from "./draft";

export async function enqueueMailTriage(userId: string | null, payload: Record<string, unknown> = { scope: "inbox" }) {
  const job = await prisma.job.create({
    data: {
      type: "MAIL_TRIAGE",
      payload: JSON.stringify(payload),
      status: "pending",
    },
  });
  await writeAudit({
    userId,
    action: "enqueue",
    entity: "Job",
    entityId: job.id,
    meta: { type: "MAIL_TRIAGE", payload },
  });
  return job;
}

async function runMailTriage(payloadRaw: string, flags: { autoTriageEnabled: boolean; autoDraftEnabled: boolean }) {
  if (!flags.autoTriageEnabled) {
    return "Skipped. autoTriageEnabled is off, so the queue left labels unchanged.";
  }

  let payload: { messageId?: string } = {};
  try {
    payload = JSON.parse(payloadRaw || "{}") as { messageId?: string };
  } catch {
    payload = {};
  }

  const [rules, toneSetting] = await Promise.all([
    prisma.triageRule.findMany(),
    getSetting("defaultTone", "formal"),
  ]);
  const tone = asTone(toneSetting);
  const messages = await prisma.mailMessage.findMany({
    where: payload.messageId ? { id: payload.messageId } : { folder: "inbox" },
    include: { user: true, drafts: true },
  });

  let labeled = 0;
  let drafted = 0;
  for (const message of messages) {
    const match = matchRules(message.subject, message.body, rules);
    const becameUrgent =
      (match.priority === "urgent" || match.label === "urgent") &&
      message.priority !== "urgent" &&
      message.label !== "urgent";
    await prisma.mailMessage.update({
      where: { id: message.id },
      data: { label: match.label, priority: match.priority },
    });
    labeled += 1;

    const hasOpenDraft = message.drafts.some((draft) => draft.status === "draft");
    if (flags.autoDraftEnabled && !hasOpenDraft) {
      await prisma.replyDraft.create({
        data: {
          messageId: message.id,
          tone,
          status: "draft",
          body: buildReply({
            fromName: message.fromName,
            subject: message.subject,
            body: message.body,
            tone,
            senderName: message.user.name,
            senderTitle: message.user.title,
            signature: message.user.signature,
          }),
        },
      });
      drafted += 1;
    }

    if (becameUrgent) {
      await prisma.notification.create({
        data: {
          userId: message.userId,
          title: "Triage marked a letter urgent",
          body: `${message.fromName}: ${message.subject}`,
        },
      });
    }
  }

  const letterWord = labeled === 1 ? "letter" : "letters";
  const draftWord = drafted === 1 ? "draft" : "drafts";
  return `Labeled ${labeled} inbox ${letterWord} and opened ${drafted} ${draftWord}.`;
}

export async function processPendingJobs() {
  const flags = await getFlags();
  const jobs = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: new Date() } },
    orderBy: { createdAt: "asc" },
  });
  const summaries: string[] = [];

  for (const job of jobs) {
    await prisma.job.update({
      where: { id: job.id },
      data: { status: "running", attempts: { increment: 1 } },
    });
    try {
      if (job.type !== "MAIL_TRIAGE") {
        throw new Error(`Unknown job type ${job.type}`);
      }
      const result = await runMailTriage(job.payload, flags);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result, lastError: "" },
      });
      summaries.push(`${job.type} completed: ${result}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message },
      });
      summaries.push(`${job.type} failed: ${message}`);
    }
  }

  return { count: jobs.length, summaries };
}
