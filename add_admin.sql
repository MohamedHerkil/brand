-- Direct insert using known user ID from signup
INSERT INTO admins (user_id, email)
VALUES ('1e121eef-b148-4dc0-8581-49ab0eeff6ce', 'divabar11@gmail.com')
ON CONFLICT (user_id) DO NOTHING;

-- Verify both admins exist
SELECT * FROM admins;
