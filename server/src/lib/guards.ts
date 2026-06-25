import type { Context, Next } from "hono";
import { timingSafeEqual } from "./timing.js";

export async function requireApiKey(c: Context, next: Next) {
  const expected = process.env.PULSE_API_KEY;
  if (!expected) {
    await next();
    return;
  }

  const provided = c.req.header("X-Pulse-Api-Key") ?? "";
  if (!provided || !timingSafeEqual(provided, expected)) {
    return c.json({ error: "Unauthorized." }, 401);
  }

  await next();
}
