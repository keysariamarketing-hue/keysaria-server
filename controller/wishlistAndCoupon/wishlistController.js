const prisma = require('../../config/db');

// Create a new wishlist item
const createWishlistItem = async (req, res) => {
  const { productId, customerId } = req.body;

  if (!productId || !customerId) {
    return res
      .status(400)
      .json({ message: 'productId or customerId not found' });
  }

  const duplicateProduct = await prisma.product.findUnique({
    where: {
      id: productId,
    },
  });
  const duplicateCustomer = await prisma.product.findUnique({
    where: {
      id: customerId,
    },
  });

  if (!duplicateProduct && !duplicateCustomer) {
    return res.status(400).json({ message: 'Product or Customer not found!' });
  }

  const duplicateWishList = await prisma.wishlist.findFirst({
    where: {
      productId,
      customerId,
    },
  });

  if (duplicateWishList) {
    return res
      .status(400)
      .json({ message: 'You have added already in wishlist!' });
  }

  try {
    const wishlistItem = await prisma.wishlist.create({
      data: {
        product: { connect: { id: productId } },
        customer: { connect: { id: customerId } },
      },
    });
    res.status(201).json(wishlistItem);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Get all wishlist items for a customer
const getWishlistByCustomer = async (req, res) => {
  const { customerId } = req.params;

  try {
    const wishlist = await prisma.wishlist.findMany({
      where: { customerId },
      include: { product: true },
    });
    res.status(200).json(wishlist);
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Delete a wishlist item
const deleteWishlistItem = async (req, res) => {
  const { productId, customerId } = req.params;
  if (!productId || !customerId) {
    return res
      .status(400)
      .json({ message: 'productId or customerId not found' });
  }
  console.log('productId', productId, customerId);
  const findWishList = await prisma.wishlist.findFirst({
    where: {
      productId,
      customerId,
    },
  });
  console.log('findWishList', findWishList);
  try {
    await prisma.wishlist.delete({
      where: { id: findWishList.id },
    });
    res.status(200).json({ message: 'Wishlist item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

module.exports = {
  createWishlistItem,
  getWishlistByCustomer,
  deleteWishlistItem,
};
