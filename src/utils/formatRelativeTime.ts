export function parseTimestamp(value: string): Date {
  if (!value) return new Date(NaN);
  if (value.includes("T")) return new Date(value);
  return new Date(value.replace(" ", "T") + "Z");
}

export function formatRelativeTime(value: string): string {
  const date = parseTimestamp(value);
  if (Number.isNaN(date.getTime())) return value;

  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) return "Just now";

  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString();
}

export function toIsoTimestamp(value: string): string {
  const date = parseTimestamp(value);
  return Number.isNaN(date.getTime()) ? value : date.toISOString();
}
