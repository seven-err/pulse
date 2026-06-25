/** Builds the URL encoded in school access QR codes. */
export function buildSchoolAccessUrl(code: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const params = new URLSearchParams({ code: code.trim().toUpperCase() });
  return `${origin}/school-access?${params.toString()}`;
}

/** Extracts a school code from a QR payload (URL or plain code). */
export function parseSchoolCodeFromInput(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const fromQuery = url.searchParams.get("code");
    if (fromQuery) return fromQuery.trim().toUpperCase().slice(0, 12);
  } catch {
    // Not a URL — treat as plain code
  }

  return trimmed.toUpperCase().slice(0, 12);
}
