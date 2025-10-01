const prisma = require('../../config/db');

const createTimeSlot = async (req, res) => {
  const { slotName, maxOrders } = req.body;
  try {
    const newTimeSlot = await prisma.timeSlot.create({
      data: {
        slotName,
        maxOrders: parseInt(maxOrders),
        currentOrders: 0,
        isAvailable: true,
      },
    });
    return res.status(201).json({ success: true, timeSlot: newTimeSlot });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Error creating time slot', error });
  }
};

const getAvailableTimeSlots = async (req, res) => {
  try {
    const availableTimeSlots = await prisma.timeSlot.findMany({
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

const getAllTimeSlots = async (req, res) => {
  try {
    const allTimeSlot = await prisma.timeSlot.findMany({
      include: {
        // sandokOrders: true,
      },
    });
    return res.status(200).json({ success: true, timeSlots: allTimeSlot });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Error fetching time slots', error });
  }
};

const getTimeSlotsById = async (req, res) => {
  try {
    const { timeSlotId } = req.params;

    const timeSlot = await prisma.timeSlot.findFirst({
      where: {
        id: timeSlotId,
      },
    });
    return res.status(200).json({ success: true, timeSlot: timeSlot });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Error fetching time slots', error });
  }
};

const updateTimeSlot = async (req, res) => {
  try {
    const { timeSlotId } = req.params;
    const { slotName, maxOrders, currentOrders } = req.body;

    await prisma.timeSlot.update({
      where: {
        id: timeSlotId,
      },
      data: {
        slotName,
        maxOrders: maxOrders ? parseInt(maxOrders) : null,
        currentOrders: currentOrders ? parseInt(currentOrders) : 0,
      },
    });
    return res.status(200).json({ message: 'Time slot update successfully!' });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: 'Error fetching time slots', error });
  }
};

const toggleTimeSlot = async (req, res) => {
  try {
    const { timeSlotId } = req.params;

    const timeSlot = await prisma.timeSlot.findFirst({
      where: {
        id: timeSlotId,
      },
    });
    await prisma.timeSlot.update({
      where: {
        id: timeSlot.id,
      },
      data: {
        isAvailable: !timeSlot.isAvailable,
      },
    });
    return res
      .status(200)
      .json({ message: 'Time slot toggle update successfully!' });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Error fetching time slots', error });
  }
};

const deleteTimeSlot = async (req, res) => {
  try {
    const { timeSlotId } = req.params;

    await prisma.timeSlot.delete({
      where: {
        id: timeSlotId,
      },
    });
    return res.status(200).json({ message: 'Delete time slot successfully!' });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: 'Error fetching time slots', error });
  }
};

module.exports = {
  createTimeSlot,
  getAllTimeSlots,
  getAvailableTimeSlots,
  getTimeSlotsById,
  updateTimeSlot,
  toggleTimeSlot,
  deleteTimeSlot,
};
