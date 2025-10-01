const express = require('express');
const router = express.Router();
const wishlistController = require('../../controller/wishlistAndCoupon/wishlistController');
const verifyJwt = require('../../middlewares/verifiyJwt');

// Create a new wishlist item
router.post(
  '/createWishlistItem',
  verifyJwt,
  wishlistController.createWishlistItem
);

// Get all wishlist items for a customer
router.get(
  '/getWishlistByCustomer/:customerId',
  verifyJwt,
  wishlistController.getWishlistByCustomer
);

// Delete a wishlist item
router.delete(
  '/deleteWishlistItem/:productId/:customerId',
  verifyJwt,
  wishlistController.deleteWishlistItem
);

module.exports = router;
