const express = require('express');
const router = express.Router();
const productTaggingController = require('./../../../controller/admin/tag/productTaggingController');
const verifiyJwt = require('../../../middlewares/verifiyJwt');

// router for product tagging
router.post(
  '/taggingMultipleProducts',
  productTaggingController.taggingMultipleProduct
);

// router for removing product tagging
router.post(
  '/removeTagFromProducts',
  productTaggingController.removeTagFromProducts
);

module.exports = router;
