# Pulse API (local dev)

Hono + SQLite backend for the Pulse frontend.

## Setup

Works on **Node 24+** — the server scripts automatically run under Node 22 via `npx` so `better-sqlite3` does not need to be rebuilt for your system Node version. No nvm required.

```bash
cd server
npm install
npm run dev
```

API runs at **http://localhost:3001**.

## Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/health` | — | Health check |
| POST | `/api/schools/verify` | — | Verify school code → session token |
| POST | `/api/schools/moderator/verify` | — | Verify school + mod code → moderator session |
| GET | `/api/session/me` | Bearer | Current session profile |
| PATCH | `/api/session/settings` | Bearer | Update nickname, student link, toggles |
| DELETE | `/api/session` | Bearer | End session |
| GET | `/api/students/search?q=` | Bearer | Search recipients |
| GET | `/api/songs/search?q=` | — | Search song catalog |
| POST | `/api/letters` | Bearer | Send a pulse |
| GET | `/api/letters/inbox` | Bearer | Received letters |
| GET | `/api/letters/sent` | Bearer | Sent letters |
| GET | `/api/letters/:id` | Bearer | Single letter |
| POST | `/api/letters/:id/reactions` | Bearer | Heart / smile / save |
| POST | `/api/letters/:id/report` | Bearer | Report message |
| POST | `/api/letters/:id/block` | Bearer | Block sender |
| GET | `/api/wall?sort=` | Bearer | Public wall feed |
| GET | `/api/admin/*` | Bearer + mod | Moderator dashboard |

## Demo data

- School and moderator codes are stored in the database (`schools.access_code`, `schools.moderator_access_code`) — not in source code.
- For local dev, set `PULSE_DEV_SCHOOL_ACCESS_CODE` and `PULSE_DEV_MODERATOR_ACCESS_CODE` in `.env`, or let the seed step print ephemeral codes on first run.
- Departments: College of Computer Science (CCS), College of Teacher Education (CTE), College of Criminal Justice Education (CCJE), Psychology Department, Nadia Catarata Jurani College of Business Education (NCJCBE), High School
- All pulses are anonymous; recipients are departments, not individual students

## API key (optional local server)

Set `PULSE_API_KEY` in `.env` to require `X-Pulse-Api-Key` on local requests. Leave unset for frictionless local dev.

## Spotify (optional)

Set `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` in `.env` and implement the proxy in `src/routes/songs.ts`.

## Production

Use the Postgres schema in `supabase/migrations/` with Supabase Edge Functions mirroring these routes.

Reset local DB:

```bash
npm run db:reset --prefix server
```
