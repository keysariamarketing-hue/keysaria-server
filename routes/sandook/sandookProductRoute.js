const express = require('express');
const router = express.Router();
const sandokProductController = require('../../controller/sandook/sandookProductController');
const verifyJwt = require('../../middlewares/verifiyJwt');

router.post(
  '/createSandokProduct',
  sandokProductController.createSandokProduct
);
router.get(
  '/getAllSandokProducts',
  sandokProductController.getAllSandokProducts
);
router.get(
  '/getSandokProductById/:id',
  sandokProductController.getSandokProductById
);
router.put(
  '/updateSandokProduct/:id',
  sandokProductController.updateSandokProduct
);
router.delete(
  '/deleteSandokProduct/:id',
  sandokProductController.deleteSandokProduct
);
router.put(
  '/decreaseFromSandookProductCart',
  sandokProductController.decreaseFromSandookProductCart
);

router.delete(
  '/removeFromCart/:customerId/:productId/:productStockId',
  //   verifyJwt,
  sandokProductController.removeFromSandookProductCart
);
module.exports = router;
