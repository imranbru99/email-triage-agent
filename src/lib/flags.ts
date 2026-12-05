import { prisma } from "./prisma";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function getFlags() {
  const [triage, draft] = await Promise.all([
    getSetting("autoTriageEnabled", "true"),
    getSetting("autoDraftEnabled", "true"),
  ]);
  return {
    autoTriageEnabled: triage === "true",
    autoDraftEnabled: draft === "true",
  };
}

export function asTone(value: string) {
  if (value === "friendly" || value === "brief" || value === "formal") return value;
  return "formal" as const;
}
