-- Remove publicly documented moderator backdoor session.

DELETE FROM sessions WHERE token = 'pulse-mod-demo-token';
