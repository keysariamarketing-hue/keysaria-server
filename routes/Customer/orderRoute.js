const express = require('express');
const router = express.Router();
const orderController = require('../../controller/customer/orderController');
const upload = require('../../middlewares/multerS3upload');
const verifyJwt = require('../../middlewares/verifiyJwt');

// Route to add a new order, protected by JWT verification middleware
router.post('/buyNowOrder', verifyJwt, orderController.buyNowOrder);

// Route to get a specific order by its ID, protected by JWT verification middleware
router.get('/getBuyOrder/:orderId', verifyJwt, orderController.getBuyOrder);

// Route to update the status of an order by its ID, protected by JWT verification middleware
router.put(
  '/updateOrderStatus/:id',
  // verifyJwt,
  orderController.updateOrderStatus
);

// Route to update the payment status of an order by its ID, protected by JWT verification middleware
router.put(
  '/upadteOrderPaymentStatus/:id',
  verifyJwt, //
  orderController.upadteOrderPaymentStatus
);

// Route to get details of all orders for a specific customer by their ID, protected by JWT verification middleware
router.get(
  '/customerOrderDetails/:id',
  verifyJwt,
  orderController.customerAllOrders
);

// Route to handle customer requests for order return, protected by JWT verification middleware
router.post(
  '/orderExchangeRequest',
  verifyJwt,
  upload.uploadFiles,
  orderController.customerOrderItemExchangeRequest
);

// Route to get the ShipRocket token
router.get('/getShipRocketToken', orderController.getShipRocketToken);

router.post('/generateInvoice', orderController.generateInvoice);

// get shipment track

module.exports = router;
