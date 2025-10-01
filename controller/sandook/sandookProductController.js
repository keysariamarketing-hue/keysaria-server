const prisma = require('../../config/db');

// Create a new SandokProduct
const createSandokProduct = async (req, res) => {
  try {
    const { sandokId, productId, productStockId, quantity } = req.body;

    if (!quantity || !sandokId || !productId || !productStockId) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const productStock = await prisma.productStock.findUnique({
      where: {
        id: productStockId,
      },
    });

    const sandookItem = await prisma.sandokProduct.findFirst({
      where: {
        sandokId,
        productId,
        productStockId,
      },
    });

    if (quantity <= productStock?.quantity) {
      if (!sandookItem) {
        let productAdd;
        try {
          productAdd = await prisma.sandokProduct.create({
            data: {
              quantity: parseInt(quantity),
              productId: productId,
              sandokId: sandokId,
              productStockId: productStockId,
            },
          });
        } catch (error) {
          console.log(error);
        }
        return res.status(201).json(productAdd);
      } else {
        // If item exists, update the quantity
        const productUpdate = await prisma.sandokProduct.update({
          where: {
            id: sandookItem.id,
          },
          data: {
            quantity: sandookItem.quantity + parseInt(quantity),
          },
        });
        res.status(200).json(productUpdate);
      }
    } else {
      return res.status(404).json({ message: 'Out of stock!' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Get all SandokProducts
const getAllSandokProducts = async (req, res) => {
  try {
    const sandokProducts = await prisma.sandokProduct.findMany({
      include: {
        sandok: true,
        product: true,
        productStock: true,
      },
    });

    res.status(200).json(sandokProducts);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Get a single SandokProduct by ID
const getSandokProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const sandokProduct = await prisma.sandokProduct.findUnique({
      where: { id },
      include: {
        sandok: true,
        product: true,
        productStock: true,
      },
    });

    if (!sandokProduct) {
      return res.status(404).json({ message: 'SandokProduct not found!' });
    }

    res.status(200).json(sandokProduct);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// decrease from sandook product cart
const decreaseFromSandookProductCart = async (req, res) => {
  try {
    const { sandokId, productId, productStockId } = req.body;
    // Validate required fields
    if (!sandokId || !productId || !productStockId) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    // Find the sandook product cart item
    const sandookItem = await prisma.sandokProduct.findFirst({
      where: {
        sandokId: sandokId,
        productId: productId,
        productStockId: productStockId,
      },
    });
    if (sandookItem) {
      // Decrease quantity if greater than 1, else remove the item from the cart
      if (sandookItem.quantity > 1) {
        const cartProduct = await prisma.sandokProduct.update({
          where: { id: sandookItem.id },
          data: {
            quantity: sandookItem.quantity - 1,
          },
        });
        res.status(200).json(cartProduct);
      } else {
        await prisma.sandokProduct.delete({
          where: { id: sandookItem.id },
        });
        res.status(200).json({ message: 'Product removed from cart.' });
      }
    } else {
      res.status(404).json({ message: 'Cart item not found.' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Api for removing a product from the cart (by product id and product stock id)...........................................
const removeFromSandookProductCart = async (req, res) => {
  try {
    const { sandokId, productId, productStockId } = req.params;

    // Validate required fields
    if (!sandokId || !productId || !productStockId) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    // Find the cart item
    const sandookItem = await prisma.sandokProduct.findFirst({
      where: {
        sandokId: sandokId,
        productId: productId,
        productStockId: productStockId,
      },
    });

    // If item does not exist, return an error
    if (!sandookItem) {
      return res
        .status(404)
        .json({ message: 'Product already removed or not found.' });
    }

    // Remove the item from the cart
    await prisma.myCart.delete({
      where: {
        id: sandookItem.id,
      },
    });
    res.status(200).json({ message: 'Product remove successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Update a SandokProduct by ID
const updateSandokProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { sandokId, productId, productStockId, quantity } = req.body;

    const updatedSandokProduct = await prisma.sandokProduct.update({
      where: { id },
      data: {
        sandokId,
        productId,
        productStockId,
        quantity,
      },
      include: {
        sandok: true,
        product: true,
        productStock: true,
      },
    });

    res.status(200).json(updatedSandokProduct);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Delete a SandokProduct by ID
const deleteSandokProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedSandokProduct = await prisma.sandokProduct.delete({
      where: { id },
    });

    res.status(200).json(deletedSandokProduct);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

module.exports = {
  createSandokProduct,
  getAllSandokProducts,
  getSandokProductById,
  updateSandokProduct,
  deleteSandokProduct,
  decreaseFromSandookProductCart,
  removeFromSandookProductCart,
};
