const express = require('express');
const router = express.Router();

const emailController = require('./../../controller/customer/emailController');

router.post('/send-order-email', emailController.sendOrderDetails);

module.exports = router;
