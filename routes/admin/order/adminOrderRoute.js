const express = require('express');
const router = express.Router();
const adminOrderController = require('../../../controller/admin/order/adminOrderController');
const verifyJwt = require('../../../middlewares/verifiyJwt');

// Route to get all orders, protected by JWT verification middleware
router.get(
  '/getAllOrders',
  adminOrderController.getAllOrders
);

// Route to get an order by its ID, protected by JWT verification middleware
router.get('/getOrderById/:id', verifyJwt, adminOrderController.getOrderById);

// Route to create a new order by order ID, protected by JWT verification middleware
router.get(
  '/createNewOrder/:orderId/',
  // verifyJwt,
  adminOrderController.createNewOrder
);

// Route to assign a courier to an order by order ID and courier ID, protected by JWT verification middleware
router.get(
  '/assignCourierToOrder/:orderId/:courierId',
  verifyJwt,
  adminOrderController.assignCourierToOrder
);

// Route to update the status of a product, protected by JWT verification middleware
router.patch(
  '/adminProducts/productStatusUpdate',
  verifyJwt,
  adminOrderController.orderStatusUpdate
);

// Route to set ShipRocket values for an order, protected by JWT verification middleware
router.patch(
  '/orderSetShipRocketValues',
  // verifyJwt,
  adminOrderController.orderSetShipRocketValues
);

router.post(
  '/createShipment',
  // verifyJwt,
  adminOrderController.createShipment
);

router.post(
  '/getShipmentTrack',
  // verifyJwt,
  adminOrderController.getShipmentTrack
);

router.post(
  '/schedulePickup',
  // verifyJwt,
  adminOrderController.schedulePickup
);

router.post(
  '/generateManifest',
  // verifyJwt,
  adminOrderController.generateManifest
);

router.post(
  '/printManifest',
  // verifyJwt,
  adminOrderController.printManifest
);

router.post(
  '/generateLabel',
  // verifyJwt,
  adminOrderController.generateLabel
);

module.exports = router;
