-- Manual migration to create all tables from Prisma schema

-- Create Role table
CREATE TABLE "Role" (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create PermitedRoutes table
CREATE TABLE "PermitedRoutes" (
    id SERIAL PRIMARY KEY,
    route TEXT NOT NULL,
    role_id INTEGER NOT NULL REFERENCES "Role"(id) ON DELETE CASCADE,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create User table
CREATE TABLE "User" (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role_id INTEGER NOT NULL REFERENCES "Role"(id) ON DELETE CASCADE,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create Customer table
CREATE TABLE "Customer" (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    phone TEXT,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create Sandok table
CREATE TABLE "Sandok" (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    pincode TEXT NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create SandokProduct table
CREATE TABLE "SandokProduct" (
    id SERIAL PRIMARY KEY,
    sandok_id INTEGER NOT NULL REFERENCES "Sandok"(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create SandokOrder table
CREATE TABLE "SandokOrder" (
    id SERIAL PRIMARY KEY,
    sandok_id INTEGER NOT NULL REFERENCES "Sandok"(id) ON DELETE CASCADE,
    order_id INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create TimeSlot table
CREATE TABLE "TimeSlot" (
    id SERIAL PRIMARY KEY,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    max_orders INTEGER NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create TimeSlotOrderRecord table
CREATE TABLE "TimeSlotOrderRecord" (
    id SERIAL PRIMARY KEY,
    time_slot_id INTEGER NOT NULL REFERENCES "TimeSlot"(id) ON DELETE CASCADE,
    order_id INTEGER NOT NULL,
    date DATE NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create BannerImage table
CREATE TABLE "BannerImage" (
    id SERIAL PRIMARY KEY,
    image_url TEXT NOT NULL,
    title TEXT,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create Categories table
CREATE TABLE "Categories" (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    image TEXT,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create Collection table
CREATE TABLE "Collection" (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    image TEXT,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create Product table
CREATE TABLE "Product" (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    discount_price DECIMAL(10,2),
    images TEXT[],
    category_id INTEGER REFERENCES "Categories"(id) ON DELETE SET NULL,
    collection_id INTEGER REFERENCES "Collection"(id) ON DELETE SET NULL,
    is_bestseller BOOLEAN NOT NULL DEFAULT false,
    type TEXT,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create ProductStock table
CREATE TABLE "ProductStock" (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES "Product"(id) ON DELETE CASCADE,
    size TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create BillingAddresses table
CREATE TABLE "BillingAddresses" (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES "Customer"(id) ON DELETE CASCADE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create ShippingAddress table
CREATE TABLE "ShippingAddress" (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES "Customer"(id) ON DELETE CASCADE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create Wishlist table
CREATE TABLE "Wishlist" (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES "Customer"(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES "Product"(id) ON DELETE CASCADE,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create MyCart table
CREATE TABLE "MyCart" (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES "Customer"(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES "Product"(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1,
    size TEXT NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create payment table
CREATE TABLE "payment" (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create Coupon table
CREATE TABLE "Coupon" (
    id SERIAL PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    discount_percentage INTEGER NOT NULL,
    max_discount_amount DECIMAL(10,2),
    min_order_amount DECIMAL(10,2),
    valid_from TIMESTAMP(3) NOT NULL,
    valid_until TIMESTAMP(3) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create NewOrder table
CREATE TABLE "NewOrder" (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES "Customer"(id) ON DELETE CASCADE,
    total_amount DECIMAL(10,2) NOT NULL,
    status TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    shipping_address_id INTEGER REFERENCES "ShippingAddress"(id) ON DELETE SET NULL,
    billing_address_id INTEGER REFERENCES "BillingAddresses"(id) ON DELETE SET NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create NewOrderitem table
CREATE TABLE "NewOrderitem" (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES "NewOrder"(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES "Product"(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    size TEXT NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create MyOrder table
CREATE TABLE "MyOrder" (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES "Customer"(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES "Product"(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create Tag table
CREATE TABLE "Tag" (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(3) NOT NULL
);

-- Create indexes for better performance
CREATE INDEX idx_user_email ON "User"(email);
CREATE INDEX idx_user_role ON "User"(role_id);
CREATE INDEX idx_customer_email ON "Customer"(email);
CREATE INDEX idx_product_category ON "Product"(category_id);
CREATE INDEX idx_product_collection ON "Product"(collection_id);
CREATE INDEX idx_order_customer ON "NewOrder"(customer_id);
CREATE INDEX idx_order_item_order ON "NewOrderitem"(order_id);
CREATE INDEX idx_order_item_product ON "NewOrderitem"(product_id);
CREATE INDEX idx_wishlist_customer ON "Wishlist"(customer_id);
CREATE INDEX idx_wishlist_product ON "Wishlist"(product_id);
CREATE INDEX idx_cart_customer ON "MyCart"(customer_id);
CREATE INDEX idx_cart_product ON "MyCart"(product_id);