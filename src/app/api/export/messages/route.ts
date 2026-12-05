import { NextResponse } from "next/server";
import { getCurrentUser, hasPermission } from "@/lib/auth";
import { csvCell } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "export.csv")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const messages = await prisma.mailMessage.findMany({
    include: { user: { select: { email: true } } },
    orderBy: { receivedAt: "desc" },
    take: 5000,
  });
  const header = ["id", "fromName", "fromEmail", "subject", "body", "folder", "priority", "label", "receivedAt", "ownerEmail"];
  const lines = [header.join(",")];
  for (const message of messages) {
    lines.push(
      [
        message.id,
        message.fromName,
        message.fromEmail,
        message.subject,
        message.body,
        message.folder,
        message.priority,
        message.label,
        message.receivedAt.toISOString(),
        message.user.email,
      ]
        .map((value) => csvCell(String(value)))
        .join(","),
    );
  }
  return new NextResponse(`\uFEFF${lines.join("\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=lumen-mail.csv",
    },
  });
}
