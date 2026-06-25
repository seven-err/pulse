import type { Context, Next } from "jsr:@hono/hono@4";

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

export function getAllowedOrigins(): string[] {
  const raw = Deno.env.get("ALLOWED_ORIGINS") ??
    "http://localhost:5173,http://127.0.0.1:5173";
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

export function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true;
  if (getAllowedOrigins().includes(origin)) return true;
  try {
    const { hostname, protocol } = new URL(origin);
    if (protocol !== "http:" && protocol !== "https:") return false;
    return hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.endsWith(".vercel.app");
  } catch {
    return false;
  }
}

export async function requireApiKey(c: Context, next: Next) {
  const expected = Deno.env.get("PULSE_API_KEY");
  if (!expected) {
    return c.json({ error: "API is not configured." }, 503);
  }

  const provided = c.req.header("X-Pulse-Api-Key") ?? "";
  if (!provided || !timingSafeEqual(provided, expected)) {
    return c.json({ error: "Unauthorized." }, 401);
  }

  await next();
}
