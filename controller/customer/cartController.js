const prisma = require('../../config/db');

// Api to get customer details by customerId.................................................................
const getCart = async (req, res) => {
  try {
    const customerId = req.params.customerId;

    // Validate customerId
    if (!customerId)
      return res.status(400).json({ message: 'Customer ID is required.' });

    // Fetch cart items for the customer
    const getCartProducts = await prisma.myCart.findMany({
      where: { customerId: customerId },
      include: { product: true, productStock: true },
      orderBy: {
        addedAt: 'asc',
      },
    });

    res.status(200).json(getCartProducts);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api for adding a product to the cart...........................................................................
const addToCart = async (req, res) => {
  try {
    const { quantity, customerId, productId, productStockId } = req.body;
    console.log(req.body);

    // Validate required fields
    if (!quantity || !customerId || !productId || !productStockId) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    // Check if the customer and product exist
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    const productStock = await prisma.productStock.findUnique({
      where: {
        id: productStockId,
      },
    });

    if (!product || !customer) {
      return res
        .status(404)
        .json({ message: 'Product or Customer not found.' });
    }

    // Check if the item already exists in the cart
    const cartItem = await prisma.myCart.findFirst({
      where: {
        customerId: customerId,
        productId: productId,
        productStockId: productStockId,
      },
    });

    // If item does not exist, add a new item to the cart
    if (quantity <= productStock?.quantity) {
      if (!cartItem) {
        const productAdd = await prisma.myCart.create({
          data: {
            quantity: parseInt(quantity),
            productId: productId,
            customerId: customerId,
            productStockId: productStockId,
          },
        });
        res.status(201).json(productAdd);
      } else {
        // If item exists, update the quantity
        const productUpdate = await prisma.myCart.update({
          where: {
            id: cartItem.id,
          },
          data: {
            quantity: cartItem.quantity + parseInt(quantity),
          },
        });
        res.status(200).json(productUpdate);
      }
    } else {
      return res.status(404).json({ message: 'Out of stock!' });
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error!', err });
  }
};

// Api for removing a product from the cart...........................................................................
const decreaseFromCart = async (req, res) => {
  try {
    const { customerId, productId, productStockId } = req.body;

    // Validate required fields
    if (!customerId || !productId || !productStockId) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    // Find the cart item
    const cartItem = await prisma.myCart.findFirst({
      where: {
        customerId: customerId,
        productId: productId,
        productStockId: productStockId,
      },
    });

    if (cartItem) {
      // Decrease quantity if greater than 1, else remove the item from the cart
      if (cartItem.quantity > 1) {
        const cartProduct = await prisma.myCart.update({
          where: { id: cartItem.id },
          data: {
            quantity: cartItem.quantity - 1,
          },
        });
        res.status(200).json(cartProduct);
      } else {
        await prisma.myCart.delete({
          where: { id: cartItem.id },
        });
        res.status(200).json({ message: 'Product removed from cart.' });
      }
    } else {
      res.status(404).json({ message: 'Cart item not found.' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api for increasing product quantity in the cart...........................................................................
const increaseFromCart = async (req, res) => {
  try {
    const { customerId, productId, productStockId } = req.body;

    // Validate required fields
    if (!customerId || !productId || !productStockId) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    // Find the cart item
    const cartItem = await prisma.myCart.findFirst({
      where: {
        customerId: customerId,
        productId: productId,
        productStockId: productStockId,
      },
    });

    // Find the product stock
    const productStock = await prisma.productStock.findUnique({
      where: {
        id: productStockId,
      },
    });

    const finalCartQuantity = cartItem.quantity + 1;

    if (productStock.quantity < finalCartQuantity) {
      res.status(400).json({
        message: `Insufficient stock! Only ${productStock.quantity} items are available in stock.`,
      });
    }

    if (cartItem) {
      const cartProduct = await prisma.myCart.update({
        where: { id: cartItem.id },
        data: {
          quantity: finalCartQuantity
        },
      });
      res.status(200).json(cartProduct);
    } else {
      res.status(404).json({ message: 'Cart item not found.' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api for removing a product from the cart (by product id and product stock id)...........................................
const removeFromCart = async (req, res) => {
  try {
    const { customerId, productId, productStockId } = req.params;

    // Validate required fields
    if (!customerId || !productId || !productStockId) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    // Find the cart item
    const cartItem = await prisma.myCart.findFirst({
      where: {
        customerId: customerId,
        productId: productId,
        productStockId: productStockId,
      },
    });

    // If item does not exist, return an error
    if (!cartItem) {
      return res
        .status(404)
        .json({ message: 'Product already removed or not found.' });
    }

    // Remove the item from the cart
    await prisma.myCart.delete({
      where: {
        id: cartItem.id,
      },
    });

    res.status(200).json({ message: 'Product remove successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

//Api for deleting cart..............................................................................................
const deleteCart = async (req, res) => {
  try {
    const { customerId } = req.params;
    const findCart = await prisma.myCart.findMany({
      where: {
        customerId,
      },
    });
    if (findCart.length === 0) {
      return res.status(400).json({ message: 'Cart already empaty!' });
    }
    await prisma.myCart.deleteMany({
      where: {
        customerId,
      },
    });
    return res.status(200).json({ message: 'Cart is deleted successfully!' });
  } catch (error) { }
};

// Api for adding a product to the cart...........................................................................
const addToCartMultipleProducts = async (req, res) => {
  try {
    const { cartItems } = req.body;
    // Validate that cartItems is provided and is an array
    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return res
        .status(400)
        .json({ message: 'Cart items are required and should be an array.' });
    }

    const addedProducts = [];

    for (const item of cartItems) {
      const { quantity, customerId, productId, productStockId } = item;

      // Validate required fields for each cart item
      if (!quantity || !customerId || !productId || !productStockId) {
        return res
          .status(400)
          .json({ message: 'All fields are required for each cart item.' });
      }

      // Check if the customer and product exist
      const customer = await prisma.customer.findUnique({
        where: { id: customerId },
      });
      const product = await prisma.product.findUnique({
        where: { id: productId },
      });

      const productStock = await prisma.productStock.findUnique({
        where: {
          id: productStockId,
        },
      });

      if (!product || !customer) {
        return res.status(404).json({
          message: `Product or Customer not found for productId: ${productId}.`,
        });
      }

      // Check if the item already exists in the cart
      const cartItem = await prisma.myCart.findFirst({
        where: {
          customerId: customerId,
          productId: productId,
          productStockId: productStockId,
        },
      });

      // Check availability of product stock
      if (quantity <= productStock?.quantity) {
        let productResult;
        // If item does not exist, add a new item to the cart
        if (!cartItem) {
          productResult = await prisma.myCart.create({
            data: {
              quantity: parseInt(quantity),
              productId: productId,
              customerId: customerId,
              productStockId: productStockId,
            },
          });
        } else {
          // If item exists, update the quantity
          productResult = await prisma.myCart.update({
            where: {
              id: cartItem.id,
            },
            data: {
              quantity: cartItem.quantity + parseInt(quantity),
            },
          });
        }
        addedProducts.push(productResult);
      } else {
        return res
          .status(404)
          .json({ message: `Out of stock for productId: ${productId}.` });
      }
    }

    res.status(201).json({
      message: 'Products added/updated in the cart successfully!',
      addedProducts,
    });
  } catch (err) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};


module.exports = {
  addToCart,
  decreaseFromCart,
  removeFromCart,
  getCart,
  deleteCart,
  addToCartMultipleProducts,
  increaseFromCart
};
