-- Verify all tables from Prisma schema exist in database
\pset format wrapped
\x on

SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'Role',
    'PermitedRoutes',
    'User',
    'Customer',
    'Sandok',
    'SandokProduct',
    'SandokOrder',
    'TimeSlot',
    'TimeSlotOrderRecord',
    'BannerImage',
    'Categories',
    'Collection',
    'Product',
    'ProductStock',
    'BillingAddresses',
    'ShippingAddress',
    'Wishlist',
    'MyCart',
    'payment',
    'Coupon',
    'NewOrder',
    'NewOrderitem',
    'MyOrder',
    'Tag',
    '_prisma_migrations'
)
ORDER BY table_name;