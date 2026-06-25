# Pulse on Supabase

Production backend: **Postgres + Edge Function** (`pulse-api`).

## Project

- **Ref:** `skanloqfrsxnigrazsax`
- **URL:** https://skanloqfrsxnigrazsax.supabase.co
- **API:** https://skanloqfrsxnigrazsax.supabase.co/functions/v1/pulse-api

## Local development

Keep using Hono + SQLite (no Supabase required):

```bash
npm run dev:all
```

Vite proxies `/api` → `localhost:3001`.

## Production frontend

Set in your hosting env (Vercel, Netlify, etc.):

```env
VITE_API_URL=https://skanloqfrsxnigrazsax.supabase.co/functions/v1/pulse-api
VITE_PULSE_API_KEY=<same secret as PULSE_API_KEY below>
```

## API security

The edge function rejects requests without a valid `X-Pulse-Api-Key` header and only allows browser origins listed in `ALLOWED_ORIGINS`.

Generate a secret (64-char hex):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Set on Supabase (required before deploy):

```bash
npx supabase secrets set PULSE_API_KEY=<your-secret> ALLOWED_ORIGINS=https://your-app.vercel.app,http://localhost:5173
```

Use the same `PULSE_API_KEY` value for `VITE_PULSE_API_KEY` in your frontend hosting env.

Direct PostgREST table access is revoked for `anon` / `authenticated` roles (`lockdown_public_api` migration). All data access goes through the edge function using `service_role`.

## Deploy Edge Function

After changing `supabase/functions/`:

```bash
npx supabase functions deploy pulse-api --no-verify-jwt
```

`--no-verify-jwt` is required: Pulse uses custom session Bearer tokens, not Supabase Auth JWTs.

## Database migrations

Migrations live in `supabase/migrations/`. Apply to linked project:

```bash
npx supabase db push
```

**New migrations:** always create with the CLI so local filenames match remote history:

```bash
npx supabase migration new your_change_name
```

Do not apply SQL via the Supabase dashboard/MCP `apply_migration` unless you then run `supabase db pull` or rename local files to match remote version IDs — otherwise `db push` will report a history mismatch.

If you see `Remote migration versions not found in local migrations directory`, local filenames must use the same version prefix as the remote `supabase_migrations.schema_migrations` table (check with `npx supabase migration list`).

## School access codes

School and moderator codes live only in Postgres (`schools.access_code`, `schools.moderator_access_code`). They are **not** in this repository or the frontend bundle. Moderators see the school code in the admin dashboard after login; set or rotate codes via Supabase SQL or dashboard.

## Adding a real school

```sql
INSERT INTO schools (name, access_code, moderator_access_code)
VALUES ('Your School Name', 'UNIQUE12', 'MOD-UNIQUE12');
```

Then import departments/students for that school's `id`. Deactivate pilot schools when ready:

```sql
UPDATE schools SET is_active = false WHERE id = '<pilot-school-uuid';
```

## Dashboard

https://supabase.com/dashboard/project/skanloqfrsxnigrazsax
