-- Department-based letters no longer require recipient_student_id

ALTER TABLE letters ALTER COLUMN recipient_student_id DROP NOT NULL;
