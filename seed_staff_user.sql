-- Seed script to add staff user with provided credentials

-- First, check if we have any roles in the database
SELECT id, name FROM "Role" LIMIT 5;

-- If no roles exist, create an admin role first
INSERT INTO "Role" (name, rank, roleId, created_at, updated_at)
SELECT 'Admin', 1, 'admin', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Role" WHERE name = 'Admin');

-- Get the admin role ID
WITH admin_role AS (
  SELECT id FROM "Role" WHERE name = 'Admin' LIMIT 1
)

-- Insert the staff user with the provided credentials
INSERT INTO "User" ("fullName", gender, dob, phone, email, password, roleId, "isVerifiedEmail", created_at, updated_at)
SELECT 
  'Keysaria Marketing', -- fullName
  'Male', -- gender
  '1990-01-01', -- dob
  '+1234567890', -- phone
  'keysariamarketing@gmail.com', -- email
  '$2b$10$wgBRB@!NUJJScj07b0Sv', -- password (should be hashed, this is just placeholder)
  (SELECT id FROM "Role" WHERE name = 'Admin' LIMIT 1), -- roleId
  true, -- isVerifiedEmail
  NOW(), -- created_at
  NOW() -- updated_at
WHERE NOT EXISTS (
  SELECT 1 FROM "User" WHERE email = 'keysariamarketing@gmail.com'
);

-- Verify the user was inserted
SELECT id, "fullName", email, roleId FROM "User" WHERE email = 'keysariamarketing@gmail.com';