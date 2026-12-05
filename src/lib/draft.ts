import type { Tone } from "./constants";

export function firstQuestion(body: string): string | null {
  const chunks = body
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  for (const chunk of chunks) {
    if (!chunk.includes("?")) continue;
    const sentences = chunk
      .split(/(?<=[.!?])\s+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean);
    const found = sentences.find((sentence) => sentence.includes("?"));
    if (found) return found;
  }
  return null;
}

function substance(question: string, tone: Tone) {
  const lower = question.toLowerCase();
  let line: string;
  if (/^(can|could|will|would|do|does|did|is|are|was|were|have|has)\b/.test(lower)) {
    line = "Yes. I will take care of it and send confirmation once it is done.";
  } else if (/^when\b/.test(lower)) {
    line = "I will confirm the time and send it before the end of the day.";
  } else if (/^where\b/.test(lower)) {
    line = "I will confirm the place and send it in the next note.";
  } else if (/^who\b/.test(lower)) {
    line = "I will name the person responsible and send that with the next note.";
  } else if (/^(why|how)\b/.test(lower)) {
    line = "I will answer in plain language and include the next step.";
  } else {
    line = "I will answer that directly and keep the follow-up on this thread.";
  }
  if (tone === "formal") return line;
  return line.replace(/I will/g, "I'll");
}

export function buildReply(input: {
  fromName: string;
  subject: string;
  body: string;
  tone: Tone;
  senderName: string;
  senderTitle?: string | null;
  signature?: string | null;
}) {
  const greeting =
    input.tone === "formal"
      ? `Dear ${input.fromName},`
      : input.tone === "friendly"
        ? `Hi ${input.fromName},`
        : `${input.fromName},`;

  const question = firstQuestion(input.body);
  let answer: string;
  if (question) {
    answer = `You asked, "${question}" ${substance(question, input.tone)}`;
  } else if (input.tone === "brief") {
    answer = `Noted on "${input.subject}". Next step to follow.`;
  } else if (input.tone === "friendly") {
    answer = `Thanks for the note on "${input.subject}". I have it, and I'll send the next step shortly.`;
  } else {
    answer = `Thank you for your note on "${input.subject}". I have it on the desk and will reply with the next step.`;
  }

  const title = input.senderTitle?.trim();
  const signature = input.signature?.trim();
  let close =
    input.tone === "formal"
      ? `Sincerely,\n${input.senderName}`
      : input.tone === "friendly"
        ? `Warmly,\n${input.senderName}`
        : `Thanks,\n${input.senderName}`;
  if (input.tone === "formal" && title) close += `\n${title}`;
  if (signature) close += `\n${signature}`;

  return `${greeting}\n\n${answer}\n\n${close}`;
}
