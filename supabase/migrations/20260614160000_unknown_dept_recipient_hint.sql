-- Unknown department for senders who aren't sure which dept to pick, plus recipient hint on letters

ALTER TABLE letters ADD COLUMN IF NOT EXISTS recipient_hint TEXT;

INSERT INTO departments (id, school_id, name, sort_order)
SELECT v.id, s.id, v.name, v.sort_order
FROM schools s
CROSS JOIN (VALUES
  ('11111111-1111-4111-8111-111111111107'::uuid, 'Unknown', 99)
) AS v(id, name, sort_order)
WHERE s.access_code = 'DEMO123'
ON CONFLICT (id) DO NOTHING;
