const paymentController = require('../../controller/payment/paymentController');
const express = require('express');
const router = express();

// create a razorpay payment instance
router.post('/create-order', paymentController.getOrderId);

// callback from the razorpay after successful tx
router.post('/callback', paymentController.paymentCallBack);

// 
router.get(
  '/getPaymentDetails/:id/:signature/:paymentSubscriptionId/:email',
  paymentController.getPaymentDetails
);

module.exports = router;
