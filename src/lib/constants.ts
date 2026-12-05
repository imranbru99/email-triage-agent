export const FOLDERS = ["inbox", "snoozed", "archive", "sent"] as const;
export const PRIORITIES = ["urgent", "high", "normal", "low"] as const;
export const LABELS = ["urgent", "finance", "scheduling", "newsletter", "personal"] as const;
export const TONES = ["formal", "friendly", "brief"] as const;
export const DRAFT_STATUSES = ["draft", "approved", "discarded"] as const;
export const THEMES = ["system", "light", "dark"] as const;
export const ROLE_NAMES = ["ADMIN", "STAFF", "USER"] as const;

export type Folder = (typeof FOLDERS)[number];
export type Priority = (typeof PRIORITIES)[number];
export type Label = (typeof LABELS)[number];
export type Tone = (typeof TONES)[number];
export type DraftStatus = (typeof DRAFT_STATUSES)[number];

export const PERMISSIONS: { key: string; description: string }[] = [
  { key: "dashboard.view", description: "View the personal desk dashboard" },
  { key: "messages.read", description: "Read mail messages" },
  { key: "messages.write", description: "Create and update mail messages" },
  { key: "messages.delete", description: "Delete mail messages" },
  { key: "drafts.read", description: "Read reply drafts" },
  { key: "drafts.write", description: "Create and update reply drafts" },
  { key: "drafts.approve", description: "Approve a draft and file the sent copy" },
  { key: "rules.read", description: "Read triage rules" },
  { key: "rules.write", description: "Create and update triage rules" },
  { key: "users.read", description: "Read user accounts" },
  { key: "users.write", description: "Create and update user accounts" },
  { key: "users.delete", description: "Delete user accounts" },
  { key: "roles.read", description: "Read roles and their permissions" },
  { key: "roles.write", description: "Edit roles and their permissions" },
  { key: "audit.read", description: "Read the audit log" },
  { key: "jobs.read", description: "Read the job queue" },
  { key: "jobs.write", description: "Enqueue and process jobs" },
  { key: "settings.read", description: "Read system settings" },
  { key: "settings.write", description: "Update system settings and feature flags" },
  { key: "blog.read", description: "Read journal posts in the studio" },
  { key: "blog.write", description: "Create and edit journal posts" },
  { key: "notifications.read", description: "Read notifications" },
  { key: "notifications.write", description: "Create and update notifications" },
  { key: "contacts.read", description: "Read contact form messages" },
  { key: "media.read", description: "Read media assets" },
  { key: "media.write", description: "Register and remove media assets" },
  { key: "testimonials.write", description: "Edit testimonials" },
  { key: "pricing.write", description: "Edit pricing plans" },
  { key: "export.csv", description: "Export mail as CSV" },
];

export const USER_PERMISSIONS = [
  "dashboard.view",
  "messages.read",
  "messages.write",
  "drafts.read",
  "drafts.write",
  "drafts.approve",
  "notifications.read",
];

export const STAFF_DENIED = new Set(["roles.write", "users.delete"]);

export const LABEL_COLORS: Record<string, string> = {
  urgent: "#8d2433",
  finance: "#1e4a38",
  scheduling: "#8a5a12",
  newsletter: "#2c3e6b",
  personal: "#6b4c7a",
};

export const PRIORITY_COLORS: Record<string, string> = {
  urgent: "#8d2433",
  high: "#b85a2a",
  normal: "#2c3e6b",
  low: "#6d645b",
};

export const PAGE_SIZE = 20;

export function titleCase(value: string) {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function oneOf<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}
