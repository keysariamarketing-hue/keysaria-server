const express = require('express');
const verifyJwt = require('../../middlewares/verifiyJwt');
const newOrderController = require('../../controller/customer/newOrderController');
const { uploadFiles } = require('../../middlewares/multerS3upload');

const router = express.Router();

// Route to add a new order, protected by JWT verification middleware
router.post('/buyNowOrder', verifyJwt, newOrderController.createNewOrder);

// Route to get a specific order by its ID, protected by JWT verification middleware
router.get('/getBuyOrder/:orderId', verifyJwt, newOrderController.getBuyOrder);

// Route to update the status of an order by its ID, protected by JWT verification middleware
// router.put(
//   '/updateOrderStatus/:id',
//   // verifyJwt,
//   orderController.updateOrderStatus
// );

// Route to update the payment status of an order by its ID, protected by JWT verification middleware
router.put(
    '/upadteOrderPaymentStatus/:id',
    verifyJwt,
    newOrderController.updateOrderPaymentStatus
);

// Route to get details of all orders for a specific customer by their ID, protected by JWT verification middleware
router.get(
    '/customerOrderDetails/:id',
    verifyJwt,
    newOrderController.customerAllOrders
);

// Route to handle customer requests for order return, protected by JWT verification middleware
router.post(
    '/orderExchangeRequest',
    verifyJwt,
    uploadFiles,
    newOrderController.customerOrderItemExchangeRequest
);

// Route to get the ShipRocket token
router.get('/getShipRocketToken', newOrderController.getShipRocketToken);

router.post('/generateInvoice', newOrderController.generateInvoice);

module.exports = router;