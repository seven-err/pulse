-- CRMC production access codes

UPDATE schools
SET
  access_code = 'CRMC26',
  moderator_access_code = 'PMODE26',
  name = 'Cebu Roosevelt Memorial Colleges (CRMC)',
  is_active = true
WHERE access_code IN ('DEMO123', 'CRMC26')
   OR id = '11111111-1111-4111-8111-111111111111';
