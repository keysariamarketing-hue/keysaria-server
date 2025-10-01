const express = require('express');
const router = express.Router();
const cartController = require('../../../controller/customer/cartController');
const verifyJwt = require('../../../middlewares/verifiyJwt');

// Add product to cart
router.post('/addToCart', cartController.addToCart); // add product to cart

// View cart for a specific customer
router.get('/getCartByCustomerId/:customerId', cartController.getCart); // view cart

// Remove product from cart
router.delete(
  '/removeFromCart/:customerId/:productId/:productStockId',
  //   verifyJwt,
  cartController.removeFromCart
);

// Decrease quantity of product in cart
router.patch('/decreaseFromCart', cartController.decreaseFromCart); // decrease product quantity in cart

module.exports = router;
