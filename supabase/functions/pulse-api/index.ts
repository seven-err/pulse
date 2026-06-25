import { Hono } from "jsr:@hono/hono@4";
import { cors } from "jsr:@hono/hono@4/cors";
import { requireModerator, requireSession } from "../_shared/auth.ts";
import type { AppVariables } from "../_shared/auth.ts";
import { getAllowedOrigins, isAllowedOrigin, requireApiKey } from "../_shared/guards.ts";
import { adminRouter } from "../_shared/routes/admin.ts";
import { departmentsRouter } from "../_shared/routes/departments.ts";
import { lettersRouter } from "../_shared/routes/letters.ts";
import { schoolsRouter } from "../_shared/routes/schools.ts";
import { sessionRouter } from "../_shared/routes/session.ts";
import { songsRouter } from "../_shared/routes/songs.ts";
import { studentsRouter } from "../_shared/routes/students.ts";
import { wallRouter } from "../_shared/routes/wall.ts";

const app = new Hono().basePath("/pulse-api");

app.use(
  "*",
  cors({
    origin: (origin) => {
      if (!origin) return getAllowedOrigins()[0] ?? "*";
      return isAllowedOrigin(origin) ? origin : null;
    },
    allowHeaders: ["Content-Type", "Authorization", "X-Pulse-Api-Key"],
  })
);

app.use("*", requireApiKey);

app.get("/api/health", (c) => c.json({ ok: true, service: "pulse-api" }));

app.route("/api/schools", schoolsRouter);

const authed = new Hono<{ Variables: AppVariables }>();
authed.use("*", requireSession);
authed.route("/session", sessionRouter);
authed.route("/students", studentsRouter);
authed.route("/departments", departmentsRouter);
authed.route("/letters", lettersRouter);
authed.route("/wall", wallRouter);

const admin = new Hono<{ Variables: AppVariables }>();
admin.use("*", requireModerator);
admin.route("/", adminRouter);
authed.route("/admin", admin);

app.route("/api/songs", songsRouter);
app.route("/api", authed);

Deno.serve(app.fetch);
