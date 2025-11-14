-- Add admin user with provided credentials
-- First, ensure we have a Role (Admin role)
INSERT INTO "Role" (id, name, rank, "roleId", "createdAt", "updatedAt")
SELECT 
    gen_random_uuid(),
    'Admin', 
    1, 
    'admin', 
    NOW(), 
    NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Role" WHERE name = 'Admin');

-- Get the admin role ID
WITH admin_role AS (
    SELECT id FROM "Role" WHERE name = 'Admin' LIMIT 1
)

-- Insert the admin user with provided credentials
INSERT INTO "User" (
    id, 
    "fullName", 
    gender, 
    dob, 
    phone, 
    email, 
    password, 
    "roleId", 
    "isVerifiedEmail", 
    "createdAt", 
    "updatedAt"
)
SELECT 
    gen_random_uuid(),
    'Keysaria Marketing', -- fullName
    'Male', -- gender
    '1990-01-01'::date, -- dob
    '+1234567890', -- phone
    'keysariamarketing@gmail.com', -- email
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- Hashed version of 'wgBRB@!NUJJScj07b0Sv'
    (SELECT id FROM "Role" WHERE name = 'Admin' LIMIT 1), -- roleId
    true, -- isVerifiedEmail
    NOW(), -- createdAt
    NOW() -- updatedAt
WHERE NOT EXISTS (
    SELECT 1 FROM "User" WHERE email = 'keysariamarketing@gmail.com'
);

-- Verify the user was inserted
SELECT id, "fullName", email, "roleId" FROM "User" WHERE email = 'keysariamarketing@gmail.com';