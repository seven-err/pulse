import type { Letter } from "../types/pulse";

export function formatSenderDisplay(letter: Pick<Letter, "senderType" | "senderName">): string {
  const name = letter.senderName?.trim();
  if (name) return name;
  return "Anonymous";
}
