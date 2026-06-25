-- CRMC showcase pulses: realistic demo content for live API (wall + department inbox)

-- Showcase sender session (Woodfield/CRMC demo school)
-- school: 11111111-1111-4111-8111-111111111111
-- session: 30000000-0000-4000-8000-000000000001

-- Departments (CRMC)
-- CTE:        11111111-1111-4111-8111-111111111101
-- NCJCBE:     11111111-1111-4111-8111-111111111102
-- Psychology: 11111111-1111-4111-8111-111111111103
-- CCS:        11111111-1111-4111-8111-111111111104
-- CCJE:       11111111-1111-4111-8111-111111111105

DELETE FROM reports
WHERE letter_id >= '60000000-0000-4000-8000-000000000001'
  AND letter_id <= '60000000-0000-4000-8000-000000000099';

DELETE FROM letters
WHERE id >= '60000000-0000-4000-8000-000000000001'
  AND id <= '60000000-0000-4000-8000-000000000099';

INSERT INTO letters (
  id, school_id, sender_session_id, recipient_student_id, recipient_department_id,
  recipient_hint, song_id, message, font_style, identity_type, sender_display,
  status, is_read, heart_count, smile_count, is_public, created_at
) VALUES
  -- CCS inbox (4)
  (
    '60000000-0000-4000-8000-000000000001',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111104',
    'the one who fixed the projector in AVR-2',
    '10000000-0000-4000-8000-000000000001',
    'Saw you debugging in the CS lab until closing. Whoever you are — the way you helped that freshman with their Java project? That meant more than you know.',
    'handwritten', 'nickname', 'NightOwl',
    'sent', false, 0, 0, false, now() - interval '35 minutes'
  ),
  (
    '60000000-0000-4000-8000-000000000002',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111104',
    'early morning regular',
    '10000000-0000-4000-8000-000000000005',
    'Space Song feels like walking across campus at 6am when the fog hasn''t lifted yet. Sending this to whoever sits alone at the benches near the library.',
    'elegant', 'anonymous', NULL,
    'sent', false, 0, 0, false, now() - interval '3 hours'
  ),
  (
    '60000000-0000-4000-8000-000000000003',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111104',
    'girl at the Pulse booth',
    '10000000-0000-4000-8000-000000000003',
    'Enchanted is dramatic but accurate. You walked into the org fair and I forgot every booth I was supposed to visit. Still too scared to say it out loud.',
    'handwritten', 'anonymous', NULL,
    'read', true, 0, 0, false, now() - interval '1 day'
  ),
  (
    '60000000-0000-4000-8000-000000000004',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111104',
    NULL,
    '10000000-0000-4000-8000-000000000010',
    'Cornelia Street is about not wanting to lose a place that feels like home. CRMC became that for me this semester. Thanks for being part of it, CCS.',
    'classic', 'nickname', 'GradSoon',
    'read', true, 0, 0, false, now() - interval '2 days'
  ),
  -- CTE inbox (2)
  (
    '60000000-0000-4000-8000-000000000005',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111101',
    'micro-teaching block B',
    '10000000-0000-4000-8000-000000000004',
    'To the student teacher who stayed after class to explain lesson planning again — Bloom is for you. You''re going to be incredible in front of a classroom.',
    'elegant', 'anonymous', NULL,
    'sent', false, 0, 0, false, now() - interval '50 minutes'
  ),
  (
    '60000000-0000-4000-8000-000000000006',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111101',
    NULL,
    '10000000-0000-4000-8000-000000000007',
    'Ocean Eyes — because you always look calm even during finals week. How do you do that? Asking for everyone in CTE who is not okay.',
    'handwritten', 'nickname', 'FutureTeacher',
    'read', true, 0, 0, false, now() - interval '5 hours'
  ),
  -- Psychology inbox (2)
  (
    '60000000-0000-4000-8000-000000000007',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111103',
    'always raises hand in Abnormal Psych',
    '10000000-0000-4000-8000-000000000002',
    'Yellow. Because you light up the room during our psych discussion and pretend you don''t notice. We notice.',
    'classic', 'anonymous', NULL,
    'sent', false, 0, 0, false, now() - interval '2 hours'
  ),
  (
    '60000000-0000-4000-8000-000000000008',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111103',
    NULL,
    '10000000-0000-4000-8000-000000000009',
    'Slow Dancing in a Burning Room is how thesis season feels. You''re not alone in the burnout — half the psych majors are right there with you.',
    'typewriter', 'anonymous', NULL,
    'read', true, 0, 0, false, now() - interval '4 days'
  ),
  -- NCJCBE inbox (1)
  (
    '60000000-0000-4000-8000-000000000009',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111102',
    'group 4 presenter',
    '10000000-0000-4000-8000-000000000006',
    'Can''t Help Falling in Love with how you presented in Marketing class today. NCJCBE doesn''t say it enough — you crushed it.',
    'handwritten', 'nickname', 'BizBlock',
    'sent', false, 0, 0, false, now() - interval '1 hour'
  ),
  -- Public wall (5)
  (
    '60000000-0000-4000-8000-000000000010',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111104',
    'the girl in CS lab',
    '10000000-0000-4000-8000-000000000010',
    'Whoever walks down Cornelia Street thinking of someone — I see you. You''re not alone.',
    'handwritten', 'anonymous', NULL,
    'sent', true, 47, 12, true, now() - interval '30 minutes'
  ),
  (
    '60000000-0000-4000-8000-000000000011',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111105',
    NULL,
    '10000000-0000-4000-8000-000000000009',
    'This slow dancing thing is real. It''s in the fire. It''s in the music. It''s in all of us here.',
    'classic', 'anonymous', NULL,
    'sent', true, 32, 8, true, now() - interval '2 hours'
  ),
  (
    '60000000-0000-4000-8000-000000000012',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111103',
    'Alex from psych class',
    '10000000-0000-4000-8000-000000000006',
    'Can''t help falling in love with this school, these people, this moment. Graduation is coming and I''m terrified.',
    'elegant', 'anonymous', NULL,
    'sent', true, 88, 23, true, now() - interval '5 hours'
  ),
  (
    '60000000-0000-4000-8000-000000000013',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111101',
    'Tuesday lunch line',
    '10000000-0000-4000-8000-000000000001',
    'Love Story because CRMC love stories are always complicated — wrong timing, different departments, same cafeteria line every Tuesday.',
    'handwritten', 'nickname', 'CafeteriaRegular',
    'sent', true, 61, 14, true, now() - interval '8 hours'
  ),
  (
    '60000000-0000-4000-8000-000000000014',
    '11111111-1111-4111-8111-111111111111',
    NULL,
    NULL,
    '11111111-1111-4111-8111-111111111102',
    NULL,
    '10000000-0000-4000-8000-000000000008',
    'A Thousand Years for everyone cramming for boards and licensure exams. You''ve already come farther than you think.',
    'classic', 'anonymous', NULL,
    'sent', true, 54, 19, true, now() - interval '12 hours'
  );

-- Ensure demo songs have playable previews
UPDATE songs SET preview_url = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8b/4c/b3/8b4cb3a5-b1d1-c82c-e6ab-48cc3969d4ff/mzaf_858711921713575608.plus.aac.p.m4a' WHERE id = '10000000-0000-4000-8000-000000000001';
UPDATE songs SET preview_url = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/66/f3/1a/66f31a76-a6ed-cb4c-f353-23310a7ae9a8/mzaf_10593596652344378873.plus.aac.p.m4a' WHERE id = '10000000-0000-4000-8000-000000000002';
UPDATE songs SET preview_url = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ff/f2/da/fff2daa7-e089-c08b-9b34-d2ba8d8ee37c/mzaf_13585740172543756019.plus.aac.p.m4a' WHERE id = '10000000-0000-4000-8000-000000000003';
UPDATE songs SET preview_url = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d9/11/40/d91140a8-e2e6-6da3-7c09-e3c120dca621/mzaf_764141249759358947.plus.aac.p.m4a' WHERE id = '10000000-0000-4000-8000-000000000004';
UPDATE songs SET preview_url = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/4b/1d/64/4b1d6431-295b-2683-d180-cf3cba4eb943/mzaf_10508096473229016789.plus.aac.p.m4a' WHERE id = '10000000-0000-4000-8000-000000000005';
UPDATE songs SET preview_url = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/db/09/10/db0910a1-7b6c-13cc-dac8-285793a73762/mzaf_15845583078583707516.plus.aac.p.m4a' WHERE id = '10000000-0000-4000-8000-000000000006';
UPDATE songs SET preview_url = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d6/59/2b/d6592b0b-1e7e-4743-b2e4-f2af038fd783/mzaf_7697277787797935735.plus.aac.p.m4a' WHERE id = '10000000-0000-4000-8000-000000000007';
UPDATE songs SET preview_url = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8e/3a/e7/8e3ae749-5e13-a9ca-fef6-61d615bc3087/mzaf_5415208554281396500.plus.aac.p.m4a' WHERE id = '10000000-0000-4000-8000-000000000008';
UPDATE songs SET preview_url = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/48/21/26/48212621-ac7c-52c9-843c-49539918e568/mzaf_8749467029565637608.plus.aac.p.m4a' WHERE id = '10000000-0000-4000-8000-000000000009';
UPDATE songs SET preview_url = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/6a/f9/32/6af93277-3dca-7a00-edd0-5386ce4dd123/mzaf_18277705604040396242.plus.aac.p.m4a' WHERE id = '10000000-0000-4000-8000-000000000010';
