-- Posted letters must survive when a sender clears their session.
-- Only moderators may delete letters (via admin API).

ALTER TABLE letters DROP CONSTRAINT IF EXISTS letters_sender_session_id_fkey;

ALTER TABLE letters ALTER COLUMN sender_session_id DROP NOT NULL;

ALTER TABLE letters
  ADD CONSTRAINT letters_sender_session_id_fkey
  FOREIGN KEY (sender_session_id) REFERENCES sessions(id) ON DELETE SET NULL;
