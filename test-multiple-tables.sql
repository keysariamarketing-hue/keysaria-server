-- Test multiple tables to ensure they were created
SELECT 'User' as table_name, EXISTS (SELECT 1 FROM "User" LIMIT 1) as exists;
SELECT 'Customer' as table_name, EXISTS (SELECT 1 FROM "Customer" LIMIT 1) as exists;
SELECT 'Product' as table_name, EXISTS (SELECT 1 FROM "Product" LIMIT 1) as exists;
SELECT 'Role' as table_name, EXISTS (SELECT 1 FROM "Role" LIMIT 1) as exists;