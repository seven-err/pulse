const BLOCKED_PATTERNS = [
  /\b(kill|die|suicide|hurt yourself)\b/i,
  /\b(ugly|stupid|loser|worthless)\b/i,
  /\b(nude|naked|sex|porn)\b/i,
  /\b(meet me behind|after class alone)\b/i,
  /https?:\/\//i,
];

export interface ModerationResult {
  allowed: boolean;
  flagged: boolean;
  reason?: string;
}

export function moderateMessage(message: string): ModerationResult {
  const trimmed = message.trim();
  if (trimmed.length < 10) {
    return { allowed: false, flagged: false, reason: "Message is too short." };
  }
  if (trimmed.length > 500) {
    return { allowed: false, flagged: false, reason: "Message exceeds 500 characters." };
  }

  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        allowed: false,
        flagged: true,
        reason: "This message may not follow Pulse community rules.",
      };
    }
  }

  return { allowed: true, flagged: false };
}
