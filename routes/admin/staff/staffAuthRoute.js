// Importing required modules and initializing router
const express = require('express');
const router = express.Router();

// Importing controller functions and middleware
const staffAuthController = require('./../../../controller/admin/staff/staffAuthController'); // Controller functions for staff authentication

// Defining routes and associating them with controller functions
router.post('/register', staffAuthController.registerUser); // Route for registering a new staff member
router.post('/login', staffAuthController.userLogin); // Route for logging in a staff member
router.get('/refresh', staffAuthController.loginRefresh); // Route for refreshing user login token
router.post('/logout', staffAuthController.userLogout); // Route for logging out a staff member
router.post('/forgotPassword', staffAuthController.forgetPassword); // Route for initiating password reset for a staff member
router.patch(
  '/resetPassword/:token',
  // verifyJwt,
  staffAuthController.resetPassword
); // Route for resetting a staff member's password
router.patch('/verifyEmail/:id', staffAuthController.verifyEmail); // Route for verifying a staff member's email

// Exporting the router for use in the application
module.exports = router;
