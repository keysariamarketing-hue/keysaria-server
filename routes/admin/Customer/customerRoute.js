const express = require('express');
const router = express.Router();
const customerController = require('../../../controller/admin/customer/customerController');
const upload = require('../../../middlewares/multerS3upload');
const verifyJwt = require('./../../../middlewares/verifiyJwt');

// View all customers..............................................................................
router.get(
  '/getAllCustomers',
  //  verifyJwt,
  customerController.getAllCustomers
);

// View a specific customer..............................................................................
router.get('/getCustomer/:id', customerController.getCustomer);

// Update customer details..............................................................................
router.patch(
  '/update/:id',
  // verifyJwt,
  upload.uploadFiles,
  customerController.updateCustomer
);

// Delete a customer.......................................................................................
router.delete('/delete/:id', customerController.deleteCustomer);

// Activate or deactivate a user..............................................................................
router.put(
  '/activeInactive/:id',
  // verifyJwt,
  customerController.makeCustomerActiveInactive
);



// <------------- BILLING ADDRESSES ---------------------->
// Create a new billing address..............................................................................
router.post(
  '/createBillingAddress',
  // verifyJwt,
  customerController.createCustomerBillingAddress
);

// Get all billing addresses of a customer..............................................................................
router.get(
  '/getBillingAddressByCustomerId/:id',
  // verifyJwt,
  customerController.getCustomerBillingAddress
);

// Get a specific billing address by ID..............................................................................
router.get(
  '/getBillingAddressById/:id',
  // verifyJwt,
  customerController.getCustomerBillingAddressById
);

// Update a billing address..............................................................................
router.patch(
  '/updateBillingAddress',
  // verifyJwt,
  customerController.updateCustomerBillingAddress
);

// Delete a billing address by ID..............................................................................
router.delete(
  '/deleteBillingAddress/:id',
  // verifyJwt,
  customerController.deleteCustomerBillingAddress
);


// <------------- BILLING ADDRESSES ---------------------->
// Create a new shipping address..............................................................................
router.post(
  '/createShippingAddress',
  // verifyJwt,
  customerController.createCustomerShippingAddress
);

// Get all shipping addresses of a customer..............................................................................
router.get(
  '/getShippingAddressByCustomerId/:id',
  // verifyJwt,
  customerController.getCustomerShippingAddressById
);

// Get a specific shipping address by ID..............................................................................
router.get(
  '/getShippingAddressById/:id',
  // verifyJwt,
  customerController.getCustomerShippingAddressById
);

// Update a shipping address..............................................................................
router.patch(
  '/updateShippingAddress',
  // verifyJwt,
  customerController.updateCustomerShippingAddress
);

// Delete a shipping address by ID..............................................................................
router.delete(
  '/deleteShippingAddress/:id',
  // verifyJwt,
  customerController.deleteCustomerShippingAddress
);

module.exports = router;
