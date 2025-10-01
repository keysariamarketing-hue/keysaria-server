const express = require('express');
const router = express.Router();
const sandokController = require('../../controller/sandook/sandookController');

router.post('/createSandok', sandokController.createSandok);
router.get('/getAllSandoks', sandokController.getAllSandoks);
router.get('/getSandokById/:id', sandokController.getSandokById);
router.get(
  '/getSandokByCustomerId/:customerId',
  sandokController.getSandokByCustomerId
);
router.put('/updateSandok/:id', sandokController.updateSandok);
router.delete('/deleteSandok/:id', sandokController.deleteSandok);

module.exports = router;
