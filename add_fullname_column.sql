-- Add missing fullName column to User table
ALTER TABLE "User" ADD COLUMN "fullName" TEXT;

-- Update existing records to copy name to fullName
UPDATE "User" SET "fullName" = name;

-- Make fullName NOT NULL after updating all records
ALTER TABLE "User" ALTER COLUMN "fullName" SET NOT NULL;

-- Optionally, you can remove the old name column if it's no longer needed
-- ALTER TABLE "User" DROP COLUMN name;

-- Verify the changes
SELECT id, name, "fullName", email FROM "User" LIMIT 5;