const prisma = require('../../config/db');

// Create sandook api...................................
const createSandok = async (req, res) => {
  const { customerId } = req.body;
  try {
    const newSandok = await prisma.sandok.create({
      data: {
        Customer: {
          connect: { id: customerId },
        },
      },
    });
    res.status(201).json(newSandok);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Get all Sandoks
const getAllSandoks = async (req, res) => {
  try {
    const sandoks = await prisma.sandok.findMany({
      include: {
        Customer: true,
        sandokProduct: true,
        sandokOrder: true,
      },
    });
    res.status(200).json(sandoks);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Get a single Sandok by ID
const getSandokById = async (req, res) => {
  try {
    const { id } = req.params;
    const sandok = await prisma.sandok.findUnique({
      where: { id },
      include: {
        Customer: true,
        sandokProduct: true,
        sandokOrder: true,
      },
    });

    if (!sandok) {
      return res.status(404).json({ message: 'Sandok not found!' });
    }

    res.status(200).json(sandok);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Get a single Sandok by ID
const getSandokByCustomerId = async (req, res) => {
  try {
    const { customerId } = req.params;
    const sandok = await prisma.sandok.findFirst({
      where: { customerId },
      include: {
        Customer: true,
        sandokProduct: {
          include: {
            product: true,
            productStock: true,
          },
        },
        sandokOrder: true,
      },
    });
    if (!sandok) {
      return res.status(404).json({ message: 'Sandok not found!' });
    }
    res.status(200).json(sandok);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Update a Sandok by ID
const updateSandok = async (req, res) => {
  try {
    const { id } = req.params;
    const { customerId, sandokProductData, sandokOrderData } = req.body;
    const updatedSandok = await prisma.sandok.update({
      where: { id },
      data: {
        customerId,
        sandokProduct: {
          upsert: sandokProductData.map((product) => ({
            where: { id: product.id },
            update: product,
            create: product,
          })),
        },
        sandokOrder: {
          upsert: sandokOrderData.map((order) => ({
            where: { id: order.id },
            update: order,
            create: order,
          })),
        },
      },
      include: {
        Customer: true,
        sandokProduct: true,
        sandokOrder: true,
      },
    });

    res.status(200).json(updatedSandok);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Delete a Sandok by ID
const deleteSandok = async (req, res) => {
  try {
    const { id } = req.params;
    const findSandook = await prisma.sandok.findUnique({
      where: {
        id,
      },
    });
    console.log('findSandook', findSandook);
    if (!findSandook) {
      return res.status(400).json({ message: 'sandook not found!' });
    }
    await prisma.sandok.update({
      where: {
        id: findSandook.id,
      },
      data: {
        customerId: null,
      },
    });

    res.status(200).json({
      message: 'Sandook deleted successfully!',
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

module.exports = {
  createSandok,
  getAllSandoks,
  getSandokById,
  updateSandok,
  deleteSandok,
  getSandokByCustomerId,
};
