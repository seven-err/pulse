-- Department-based anonymous pulses (replaces per-student targeting)

CREATE TABLE IF NOT EXISTS departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_departments_school ON departments(school_id);

ALTER TABLE sessions ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES departments(id) ON DELETE SET NULL;

ALTER TABLE letters ADD COLUMN IF NOT EXISTS recipient_department_id UUID REFERENCES departments(id) ON DELETE SET NULL;

ALTER TABLE letters ALTER COLUMN recipient_student_id DROP NOT NULL;

CREATE INDEX IF NOT EXISTS idx_letters_department ON letters(recipient_department_id, status);

-- Seed departments for Woodfield (DEMO123)
INSERT INTO departments (id, school_id, name, sort_order)
SELECT v.id, s.id, v.name, v.sort_order
FROM schools s
CROSS JOIN (VALUES
  ('11111111-1111-4111-8111-111111111101'::uuid, 'Science', 1),
  ('11111111-1111-4111-8111-111111111102'::uuid, 'Mathematics', 2),
  ('11111111-1111-4111-8111-111111111103'::uuid, 'English & Humanities', 3),
  ('11111111-1111-4111-8111-111111111104'::uuid, 'Arts & Music', 4),
  ('11111111-1111-4111-8111-111111111105'::uuid, 'Athletics', 5),
  ('11111111-1111-4111-8111-111111111106'::uuid, 'Student Life', 6)
) AS v(id, name, sort_order)
WHERE s.access_code = 'DEMO123'
ON CONFLICT (id) DO NOTHING;

ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
