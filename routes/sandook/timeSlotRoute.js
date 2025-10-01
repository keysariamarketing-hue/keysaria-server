const express = require('express');
const router = express.Router();
const timeSlotController = require('./../../controller/sandook/timeSlotController');

router.post('/createTimeSlot', timeSlotController.createTimeSlot);
router.get('/getAllTimeSlots', timeSlotController.getAllTimeSlots);
router.get(
  '/getAllTimeSlotsById/:timeSlotId',
  timeSlotController.getTimeSlotsById
);
router.get('/getAvailableTimeSlots', timeSlotController.getAvailableTimeSlots);
router.patch('/toggleTimeSlot/:timeSlotId', timeSlotController.toggleTimeSlot);
router.patch('/updateTimeSlot/:timeSlotId', timeSlotController.updateTimeSlot);
router.delete('/deleteTimeSlot/:timeSlotId', timeSlotController.deleteTimeSlot);

module.exports = router;
