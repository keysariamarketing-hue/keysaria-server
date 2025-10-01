const express = require('express');
const router = express.Router();
const adminOrderController = require('../../../controller/admin/order/adminNewOrderController');
const verifyJwt = require('../../../middlewares/verifiyJwt');

router.get(
    '/getAllOrders',
    adminOrderController.getAllNewOrders
);

router.get('/getOrderById/:id', verifyJwt, adminOrderController.getOrderById);

// Route to update the status of a product, protected by JWT verification middleware
router.patch(
    '/adminProducts/productStatusUpdate',
    verifyJwt,
    adminOrderController.updateOrderStatus
);

// create order for courrier
// set shiprocket values
// create shipment



module.exports = router;