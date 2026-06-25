import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import "./db/index.js";
import { requireModerator, requireSession } from "./lib/auth.js";
import { requireApiKey } from "./lib/guards.js";
import { adminRouter } from "./routes/admin.js";
import { departmentsRouter } from "./routes/departments.js";
import { lettersRouter } from "./routes/letters.js";
import { schoolsRouter } from "./routes/schools.js";
import { sessionRouter } from "./routes/session.js";
import { songsRouter } from "./routes/songs.js";
import { studentsRouter } from "./routes/students.js";
import { wallRouter } from "./routes/wall.js";

const app = new Hono();

const allowedOrigins = (process.env.ALLOWED_ORIGINS ??
  "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  "*",
  cors({
    origin: allowedOrigins,
    allowHeaders: ["Content-Type", "Authorization", "X-Pulse-Api-Key"],
  })
);

app.use("*", requireApiKey);

app.get("/api/health", (c) => c.json({ ok: true, service: "pulse-api" }));

app.route("/api/schools", schoolsRouter);

const authed = new Hono<{ Variables: import("./lib/auth.js").AppVariables }>();
authed.use("*", requireSession);
authed.route("/session", sessionRouter);
authed.route("/students", studentsRouter);
authed.route("/departments", departmentsRouter);
authed.route("/letters", lettersRouter);
authed.route("/wall", wallRouter);

const admin = new Hono<{ Variables: import("./lib/auth.js").AppVariables }>();
admin.use("*", requireModerator);
admin.route("/", adminRouter);
authed.route("/admin", admin);

app.route("/api/songs", songsRouter);
app.route("/api", authed);

const port = Number(process.env.PORT ?? 3001);

serve({ fetch: app.fetch, port }, () => {
  console.log(`Pulse API running at http://localhost:${port}`);
});
