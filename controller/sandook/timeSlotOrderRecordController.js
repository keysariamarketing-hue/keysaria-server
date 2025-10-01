const { query } = require('express');
const prisma = require('../../config/db');

const getAllOrderRecordWithAllSlot = async (req, res) => {
  try {
    const orderRecord = await prisma.timeSlotOrderRecord.findMany({
      include: {
        sandokOrders: true,
      },
    });
    return res.status(200).json(orderRecord);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Internal server error!' });
  }
};

const getAllOrderRecordWithSlotByDate = async (req, res) => {
  try {
    const { date } = req.query;
    console.log('query', date);

    // Convert the provided date string into a Date object at the start of the day (00:00:00)
    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);

    // Create the end of the day (23:59:59)
    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const orderRecord = await prisma.timeSlotOrderRecord.findMany({
      where: {
        timeSlotDate: {
          gte: startOfDay,
          lt: endOfDay,
        },
      },
      include: {
        sandokOrders: true,
      },
    });

    return res.status(200).json(orderRecord);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Internal server error!' });
  }
};

const getAvailableTimeSlots = async (req, res) => {
  try {
    const availableTimeSlots = await prisma.timeSlotOrderRecord.findMany({
      where: { isAvailable: true },
    });

    // Add remaining order count for each time slot
    const timeSlotsWithRemainingOrders = availableTimeSlots.map((slot) => {
      return {
        ...slot,
        remainingOrders: slot.maxOrders - slot.currentOrders,
      };
    });

    return res.status(200).json({
      success: true,
      timeSlots: timeSlotsWithRemainingOrders,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Error fetching time slots', error });
  }
};

module.exports = {
  getAllOrderRecordWithAllSlot,
  getAllOrderRecordWithSlotByDate,
  getAvailableTimeSlots,
};
