-- Ensure Unknown department exists for CRMC (match by school id, not access_code)

INSERT INTO departments (id, school_id, name, sort_order)
SELECT
  '11111111-1111-4111-8111-111111111107'::uuid,
  s.id,
  'Unknown',
  99
FROM schools s
WHERE s.id = '11111111-1111-4111-8111-111111111111'
ON CONFLICT (id) DO UPDATE SET
  school_id = EXCLUDED.school_id,
  name = EXCLUDED.name,
  sort_order = EXCLUDED.sort_order;
