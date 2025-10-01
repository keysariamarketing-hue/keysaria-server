const express = require('express');
const router = express.Router();
const timeSlotOrderRecordController = require('./../../controller/sandook/timeSlotOrderRecordController');

router.get(
  '/getAllOrderRecordWithAllSlot',
  timeSlotOrderRecordController.getAllOrderRecordWithAllSlot
);
router.get(
  '/getAllOrderRecordWithSlotByDate',
  timeSlotOrderRecordController.getAllOrderRecordWithSlotByDate
);
router.get(
  '/getAvailableTimeSlots',
  timeSlotOrderRecordController.getAvailableTimeSlots
);

module.exports = router;
