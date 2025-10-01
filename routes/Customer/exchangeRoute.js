const express = require('express');
const verifyJwt = require('../../middlewares/verifiyJwt');
const { uploadFiles } = require('../../middlewares/multerS3upload');
const { getAllExchangedProducts, updateExchangeStatus, requestExchange } = require('../../controller/customer/exchangeController');


const router = express.Router();

// Customer API
router.post("/request-exchange", verifyJwt, uploadFiles, requestExchange);

// Admin APIs
router.get("/exchanges", verifyJwt, getAllExchangedProducts);
router.put("/exchange-status", verifyJwt, updateExchangeStatus);


module.exports = router;
