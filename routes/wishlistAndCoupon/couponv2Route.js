const express = require('express');
const router = express.Router();
const couponV2Controller = require('../../controller/wishlistAndCoupon/coupon_v2_controller');

// POST /coupons
router.post('/', couponV2Controller.createCoupon);

// GET /coupons
router.get('/', couponV2Controller.getAllCoupons);

// GET /coupons/:code
router.get('/:code', couponV2Controller.getCouponByCode);

// validate coupon before making order
router.post('/validate/:code', couponV2Controller.validateCoupon);

module.exports = router;
