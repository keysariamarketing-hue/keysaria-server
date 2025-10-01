const express = require('express');
const router = express.Router();
const couponController = require('../../controller/wishlistAndCoupon/couponController');
const verifyJwt = require('../../middlewares/verifiyJwt');

// Create a new coupon
router.post(
  '/createCoupon',
  //  verifyJwt,
  couponController.createCoupon
);

// Get all coupons
router.get('/getAllCoupons', verifyJwt, couponController.getAllCoupons);

// Get Coupon By Id
router.get(
  '/getCouponById/:couponId',
  verifyJwt,
  couponController.getCouponById
);

// Update a coupon
router.put(
  '/updateCoupon/:couponId',
  // verifyJwt,
  couponController.updateCoupon
);

// Delete a coupon
router.delete(
  '/deleteCoupon/:couponId',
  verifyJwt,
  couponController.deleteCoupon
);

// Update Product Price Using Coupon
router.put(
  '/applyCoupon',
  // verifyJwt,
  couponController.updateProductPriceUsingProductId
);

router.put(
  '/removeCoupon',
  verifyJwt,
  couponController.removeProductPriceUsingCouponId
);
module.exports = router;
