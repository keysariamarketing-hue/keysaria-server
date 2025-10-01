const express = require('express');
const router = express.Router();
const sandokOrderController = require('./../../controller/sandook/sandookOrderController');

router.post('/createSandokOrder', sandokOrderController.createSandokOrder);
router.get('/getAllSandokOrders', sandokOrderController.getAllSandokOrders);
router.get('/getSandokOrderById/:id', sandokOrderController.getSandokOrderById);
router.post('/upadtePrepaidPaymentStatus', sandokOrderController.updateConvenienceChargeStatus);

router.get(
  '/getSandokOrderByCustomerId/:customerId',
  sandokOrderController.getSandokOrderByCustomerId
);
router.put('/updateSandokOrder', sandokOrderController.updateSandokOrder);
router.patch(
  '/updateOrderStatus',
  sandokOrderController.adminUpdateOrderStatus
);
router.delete(
  '/deleteSandokOrder/:id',
  sandokOrderController.deleteSandokOrder
);
router.patch(
  '/cancelSanookOrder/:orderId',
  sandokOrderController.cancelSandookOrderByCustomer
);
module.exports = router;
