-- Moderator access codes and production school cleanup

ALTER TABLE schools ADD COLUMN IF NOT EXISTS moderator_access_code TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_schools_moderator_code
  ON schools (moderator_access_code)
  WHERE moderator_access_code IS NOT NULL;

-- Pilot/staging school — rotate before public launch
UPDATE schools
SET moderator_access_code = 'WFMOD26'
WHERE access_code = 'DEMO123';

-- Deactivate placeholder demo schools (not real deployments)
UPDATE schools
SET is_active = false
WHERE access_code IN ('PULSE2024', 'SHS001');
