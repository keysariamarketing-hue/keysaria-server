const express = require('express');
const router = express.Router();
const customerController = require('./../../controller/customer/checkoutController');
const verifyJwt = require('./../../middlewares/verifiyJwt');


// <------------------------------------------------ BILLING ADDRESS ----------------------------------------------->
// Create a new billing address..............................................................................
router.post(
  '/createBillingAddress',
  verifyJwt,
  customerController.createCustomerBillingAddress
);

// Get a specific billing address by ID..............................................................................
router.get(
  '/getBillingAddressById/:id',
  verifyJwt,
  customerController.getCustomerBillingAddressById
);

// Get all billing addresses of a customer..............................................................................
router.get(
  '/getBillingAddressByCustomerId/:id',
  verifyJwt,
  customerController.getCustomerBillingAddressByCustomerId
);

// Update a billing address..............................................................................
router.patch(
  '/updateBillingAddress',
  verifyJwt,
  customerController.updateCustomerBillingAddress
);

// Delete a billing address by ID..............................................................................
router.delete(
  '/deleteBillingAddress/:id',
  verifyJwt,
  customerController.deleteCustomerBillingAddress
);


// <------------------------------------------------ SHIPPING ADDRESS ----------------------------------------------->
// Create a new shipping address..............................................................................
router.post(
  '/createShippingAddress',
  // verifyJwt,
  customerController.createCustomerShippingAddress
);

// Get a specific shipping address by ID..............................................................................
router.get(
  '/getShippingAddressById/:id',
  verifyJwt,
  customerController.getCustomerShippingAddressById
);

// Get all shipping addresses of a customer..............................................................................
router.get(
  '/getShippingAddressByCustomerId/:id',
  // verifyJwt,
  customerController.getCustomerShippingAddressByCustomerId
);

// Update a shipping address..............................................................................
router.patch(
  '/updateShippingAddress',
  verifyJwt,
  customerController.updateCustomerShippingAddress
);

// Delete a shipping address by ID..............................................................................
router.delete(
  '/deleteShippingAddress/:id',
  verifyJwt,
  customerController.deleteCustomerShippingAddress
);

module.exports = router;
