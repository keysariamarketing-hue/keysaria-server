const express = require('express');
const router = express.Router();
const cartController = require('../../controller/customer/cartController');
const verifyJwt = require('../../middlewares/verifiyJwt');

// Add product to cart
router.post('/addToCart', cartController.addToCart);

// View cart for a specific customer
router.get('/getCart/:customerId', cartController.getCart);

// Remove product from cart
router.delete(
  '/removeFromCart/:customerId/:productId/:productStockId',
  //   verifyJwt,
  cartController.removeFromCart
);

// delete cart
router.delete(
  '/deleteCart/:customerId',
  //   verifyJwt,
  cartController.deleteCart
);

// Decrease quantity of product in cart
router.put('/decreaseFromCart', cartController.decreaseFromCart);

router.put('/increaseFromCart', cartController.increaseFromCart);

module.exports = router;
