-- CRMC official college departments + High School (replaces Student Life)

UPDATE departments SET name = 'College of Teacher Education', sort_order = 1
WHERE id = '11111111-1111-4111-8111-111111111101';

UPDATE departments SET name = 'Nadia Catarata Jurani College of Business Education', sort_order = 2
WHERE id = '11111111-1111-4111-8111-111111111102';

UPDATE departments SET name = 'Psychology Department', sort_order = 3
WHERE id = '11111111-1111-4111-8111-111111111103';

UPDATE departments SET name = 'College of Computer Science', sort_order = 4
WHERE id = '11111111-1111-4111-8111-111111111104';

UPDATE departments SET name = 'College of Criminal Justice Education', sort_order = 5
WHERE id = '11111111-1111-4111-8111-111111111105';

UPDATE departments SET name = 'High School', sort_order = 6
WHERE id = '11111111-1111-4111-8111-111111111106';

DELETE FROM letters
WHERE recipient_department_id = '11111111-1111-4111-8111-111111111107';

UPDATE sessions SET department_id = NULL
WHERE department_id = '11111111-1111-4111-8111-111111111107';

DELETE FROM departments
WHERE id = '11111111-1111-4111-8111-111111111107';
