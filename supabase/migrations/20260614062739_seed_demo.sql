-- Demo seed data for Pulse (Woodfield High School)

INSERT INTO schools (id, name, access_code) VALUES
  ('11111111-1111-4111-8111-111111111111', 'Woodfield High School', 'DEMO123'),
  ('22222222-2222-4222-8222-222222222222', 'Pulse Academy', 'PULSE2024'),
  ('33333333-3333-4333-8333-333333333333', 'Sunrise High School', 'SHS001');

INSERT INTO songs (id, title, artist, album, duration, cover_color) VALUES
  ('10000000-0000-4000-8000-000000000001', 'Love Story', 'Taylor Swift', 'Fearless', '3:55', '#fda4af'),
  ('10000000-0000-4000-8000-000000000002', 'Yellow', 'Coldplay', 'Parachutes', '4:29', '#fde68a'),
  ('10000000-0000-4000-8000-000000000003', 'Enchanted', 'Taylor Swift', 'Speak Now', '5:52', '#c4b5fd'),
  ('10000000-0000-4000-8000-000000000004', 'Bloom', 'The Paper Kites', 'Woodland', '2:37', '#6ee7b7'),
  ('10000000-0000-4000-8000-000000000005', 'Space Song', 'Beach House', 'Depression Cherry', '5:02', '#93c5fd'),
  ('10000000-0000-4000-8000-000000000006', 'Can''t Help Falling in Love', 'Elvis Presley', 'Blue Hawaii', '3:01', '#fca5a5'),
  ('10000000-0000-4000-8000-000000000007', 'Ocean Eyes', 'Billie Eilish', 'dont smile at me', '3:22', '#7dd3fc'),
  ('10000000-0000-4000-8000-000000000008', 'A Thousand Years', 'Christina Perri', 'The Twilight Saga', '4:45', '#d8b4fe'),
  ('10000000-0000-4000-8000-000000000009', 'Slow Dancing in a Burning Room', 'John Mayer', 'Continuum', '4:01', '#fdba74'),
  ('10000000-0000-4000-8000-000000000010', 'Cornelia Street', 'Taylor Swift', 'Lover', '4:47', '#f9a8d4');

INSERT INTO students (id, school_id, name, nickname, grade, avatar_color, initials) VALUES
  ('20000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'Alex Rivera', 'AlexR', 'Grade 11', '#fda4af', 'AR'),
  ('20000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 'Jamie Solis', 'JamSol', 'Grade 10', '#c4b5fd', 'JS'),
  ('20000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', 'Morgan Lee', 'MorgL', 'Grade 12', '#6ee7b7', 'ML'),
  ('20000000-0000-4000-8000-000000000004', '11111111-1111-4111-8111-111111111111', 'Sam Dela Cruz', 'SamDC', 'Grade 11', '#93c5fd', 'SD'),
  ('20000000-0000-4000-8000-000000000005', '11111111-1111-4111-8111-111111111111', 'Casey Tan', 'CaseyT', 'Grade 9', '#fde68a', 'CT'),
  ('20000000-0000-4000-8000-000000000006', '11111111-1111-4111-8111-111111111111', 'Jordan Park', 'JordP', 'Grade 12', '#fdba74', 'JP'),
  ('20000000-0000-4000-8000-000000000007', '11111111-1111-4111-8111-111111111111', 'Riley Santos', 'RilSan', 'Grade 10', '#f9a8d4', 'RS'),
  ('20000000-0000-4000-8000-000000000008', '11111111-1111-4111-8111-111111111111', 'Taylor Reyes', 'TayRey', 'Grade 11', '#a5f3fc', 'TR');

INSERT INTO sessions (id, school_id, token, student_id, display_name, is_moderator, expires_at) VALUES
  (
    '30000000-0000-4000-8000-000000000001',
    '11111111-1111-4111-8111-111111111111',
    gen_random_uuid()::text,
    '20000000-0000-4000-8000-000000000001',
    'Demo Sender',
    false,
    now() + interval '30 days'
  );

INSERT INTO letters (
  id, school_id, sender_session_id, recipient_student_id, song_id, message,
  font_style, identity_type, sender_display, status, is_read, heart_count, smile_count, is_public, created_at
) VALUES
  (
    '40000000-0000-4000-8000-000000000001',
    '11111111-1111-4111-8111-111111111111',
    '30000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000001',
    'I''ve been wanting to say this for a while. Every time I see you in the hallway, my heart does something I can''t quite explain.',
    'handwritten', 'anonymous', NULL, 'sent', false, 5, 2, false, now() - interval '2 hours'
  ),
  (
    '40000000-0000-4000-8000-000000000002',
    '11111111-1111-4111-8111-111111111111',
    '30000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000003',
    'You looked so beautiful at the event yesterday. I was enchanted to meet you.',
    'elegant', 'nickname', 'StargazerX', 'sent', false, 12, 4, false, now() - interval '1 day'
  ),
  (
    '40000000-0000-4000-8000-000000000003',
    '11111111-1111-4111-8111-111111111111',
    '30000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000005',
    'Hey, I just wanted you to know that your laugh is literally the best sound in the universe.',
    'classic', 'named', 'Jordan Park', 'read', true, 8, 6, false, now() - interval '3 days'
  ),
  (
    '40000000-0000-4000-8000-000000000004',
    '11111111-1111-4111-8111-111111111111',
    '30000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000002',
    '10000000-0000-4000-8000-000000000010',
    'Whoever walks down Cornelia Street thinking of someone — I see you. You''re not alone.',
    'handwritten', 'anonymous', NULL, 'sent', true, 47, 12, true, now() - interval '30 minutes'
  ),
  (
    '40000000-0000-4000-8000-000000000005',
    '11111111-1111-4111-8111-111111111111',
    '30000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000003',
    '10000000-0000-4000-8000-000000000009',
    'This slow dancing thing is real. It''s in the fire. It''s in the music.',
    'classic', 'nickname', 'NightOwl22', 'sent', true, 32, 8, true, now() - interval '2 hours'
  );

INSERT INTO reports (id, letter_id, reporter_session_id, reason, description, status, created_at) VALUES
  (
    '50000000-0000-4000-8000-000000000001',
    '40000000-0000-4000-8000-000000000001',
    '30000000-0000-4000-8000-000000000001',
    'Bullying or harassment',
    '"Sample flagged content"',
    'pending',
    now() - interval '1 hour'
  );
