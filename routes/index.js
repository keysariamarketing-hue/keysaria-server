const express = require('express');
const router = express.Router();

// ==================== CUSTOMER ====================
const customerAuthRoute = require('./Customer/customerAuthRoute'); // Route handlers for customer authentication
const checkoutRoute = require('./Customer/checkoutRoute'); // Route handlers for customers
const customerCartRoute = require('./Customer/cartRoute'); // Route handlers for my cart
const orderRoute = require('./Customer/orderRoute'); // Route handlers for customer orders
const newOrderRoute = require('./Customer/newOrderRoute'); // Route handlers for customer orders
const emailRoute = require('./Customer/emailRoute');
const ReviewRatingRoute = require('./reviewAndRatings/ReviewRatingRoute'); // Route handlers for ratings
const couponV2Route = require('./wishlistAndCoupon/couponv2Route'); // Route handlers for coupons
const wishlistRoute = require('./wishlistAndCoupon/wishlistRoute'); // Route handlers for wishlist
const payment = require('./payment/paymentRoute'); // Route handlers for payment
const publicCategoryRoutes = require('./publicRoutes/publicRoute');
const bannerRoute = require('./banner/bannerRoute');
const exchangeRouter = require('./Customer/exchangeRoute');

// ==================== SANDOOK ====================
const sandookProductRoute = require('./sandook/sandookProductRoute'); // Route handlers for sandook product route
const sandookOrderRoute = require('./sandook/sandookOrderRoute'); // Route handlers for sandook order route
const sandookRoute = require('./sandook/sandookRoute'); // Route handlers for sandook route
const timeSlotRoute = require('./sandook/timeSlotRoute');
const timeSlotOrderRecordRoute = require('./sandook/timeSlotOrderRecordRoute');

// ==================== ADMIN ====================
const adminProduct = require('./admin/product/adminProductRoute'); // Route handlers for admin product
const adminOrder = require('./admin/order/adminOrderRoute'); // Route handlers for admin order
const newAdminOrder = require('./admin/order/adminNewOrderRoute'); // Route handlers for admin order
const adminCategory = require('./admin/product/adminCategoryRoute'); // Route handlers for admin category
const adminCollection = require('./admin/product/adminCollectionRoute'); // Route handlers for admin collection
const roleRoute = require('./roleAndPermissions/roleRoute'); // Route handlers for roles
const permissionRoute = require('./roleAndPermissions/permissionRoute'); // Route handlers for permissions
const adminCustomerRoute = require('./admin/Customer/customerRoute'); // Route handlers for admin customer route
const staffAuthRoute = require('./admin/staff/staffAuthRoute'); // Route handlers for staff auth
const staffRoute = require('./admin/staff/staffRoute'); // Route handlers for staff
const adminSideCartRoute = require('./admin/Customer/cartRoute'); // Route handlers for my cart
const salesReportRoute = require('./admin/salesReport/salesReportRoute'); // Route handlers for admin product
const dashboardRoute = require('./admin/salesReport/dashboardRoute'); // Route handlers for admin product

// ==================== DEPRECATED ====================
const couponRoute = require('./wishlistAndCoupon/couponRoute'); // Route handlers for coupons
const tagRoute = require('./admin/tag/tagRoute'); // Route handlers for tags
const productTaggingRoute = require('./admin/tag/productTaggingRoute'); // Route handlers for product product tagging

// ========================================================================================================

//add banner route
router.use('/banner', bannerRoute); // Endpoint for banner-related operations

// Assigning route for wishlist and coupons...........................................................................
router.use('/coupon', couponRoute); // Endpoint for coupons-related operations
router.use('/coupon/v2', couponV2Route); // Endpoint for coupons-related operations
router.use('/wishlist', wishlistRoute); // Endpoint for wishlist-related operations

// Assigning route for review and ratings............................................................................
router.use('/reviewAndRating', ReviewRatingRoute); // Endpoint for review and rating-related operations

// Customer Public Routes
router.use('/public/category', publicCategoryRoutes); // Endpoint for product category-related operations
router.use('/public/product', publicCategoryRoutes); // Endpoint for product category-related operations
router.use('/public/collection', publicCategoryRoutes); // Endpoint for product category-related operations
router.use('/public/weartype', publicCategoryRoutes); // Endpoint for product category-related operations

// Assigning route for the customer and retailer pannel................................................................
router.use('/customerAuth', customerAuthRoute); // Endpoint for customer authentication
router.use('/customer/checkout', checkoutRoute); // Endpoint for customer-related operations
router.use('/customer/myCart', customerCartRoute); // Endpoint for product category-related operations
router.use('/customer/myOrder', orderRoute); // Endpoint for product category-related operations
router.use('/customer/myOrderV2', newOrderRoute); // Endpoint for product category-related operations
router.use('/customer/exchange', exchangeRouter); // Endpoint for product category-related operations

// Customer Orders
router.use('/myOrder', orderRoute); // Endpoint for product category-related operations
router.use('/sendEmail', emailRoute); // Endpoint for product send order mail for customer

// Assigning route for the customer and retailer pannel................................................................
router.use('/sandookProduct', sandookProductRoute); // Endpoint for sandook product-related operations
router.use('/sandook/timeSlotOrderRecord', timeSlotOrderRecordRoute); // Endpoint for sandook product-related operations
router.use('/sandook/timeSlot', timeSlotRoute); // Endpoint for sandook product-related operations
router.use('/sandookOrder', sandookOrderRoute); // Endpoint for sandook order-related operations
router.use('/sandook', sandookRoute); // Endpoint for sandook related operations

// Assigning route for payment........................................................................................
router.use('/payment', payment); // Endpoint for payment-related operations

// <------------------------------------ ADMIN ------------------------------------------------------->
// Assigning route for admin pannel...................................................................................
router.use('/staffAuth', staffAuthRoute); // Endpoint for staff-related operations
router.use('/staff', staffRoute); // Endpoint for staff-related operations
router.use('/admin/dashboard', dashboardRoute); // Endpoint for admin category-related operations
router.use('/admin/category', adminCategory); // Endpoint for admin category-related operations
router.use('/admin/collection', adminCollection); // Endpo`int for admin category-related operations
router.use('/admin/product', adminProduct); // Endpoint for admin product-related operations
router.use('/admin/order/v2', newAdminOrder); // Endpoint for admin order-related operations

// DONT TEST
router.use('/admin/order', adminOrder); // Endpoint for admin order-related operations

router.use('/admin/customer', adminCustomerRoute); // Endpoint for admin customer-related operations
router.use('/admin/report', salesReportRoute); // Endpoint for admin sales reports
router.use('/admin/customer/cart', adminSideCartRoute); // Endpoint for admin customer-related operations

// Assigning route for tag and product tagging...........................................................................
router.use('/tag', tagRoute); // Endpoint for tag-related operations
router.use('/productTagging', productTaggingRoute); // Endpoint for product tagging-related operations

// Assigning route for the RBAC (Role-Based Access Control) system..................................................
router.use('/role', roleRoute); // Endpoint for role-related operations
router.use('/permission', permissionRoute); // Endpoint for permission-related operations

// Exporting the router for use in the application
module.exports = router;


// new order apis for customer and admin
// new coupon apis
// sandook apis
// exchange
// payment


