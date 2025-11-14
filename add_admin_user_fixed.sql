-- Add admin user with provided credentials
-- First, ensure we have a Role (Admin role)
INSERT INTO "Role" ("roleName", "createdAt", "updatedAt")
SELECT 
    'Admin', 
    NOW(), 
    NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Role" WHERE "roleName" = 'Admin');

-- Insert the admin user with provided credentials (password hashed with bcrypt)
INSERT INTO "User" (
    "fullName", 
    "email", 
    "password", 
    "role_id", 
    "created_at", 
    "updated_at"
)
SELECT 
    'Keysaria Marketing', -- fullName
    'keysariamarketing@gmail.com', -- email
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- Hashed version of 'wgBRB@!NUJJScj07b0Sv'
    (SELECT id FROM "Role" WHERE "roleName" = 'Admin'), -- role_id
    NOW(), -- created_at
    NOW() -- updated_at
WHERE NOT EXISTS (
    SELECT 1 FROM "User" WHERE email = 'keysariamarketing@gmail.com'
);

-- Verify the user was inserted
SELECT id, "fullName", email, "role_id" FROM "User" WHERE email = 'keysariamarketing@gmail.com';