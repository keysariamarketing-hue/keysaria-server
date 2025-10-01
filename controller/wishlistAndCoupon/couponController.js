const prisma = require('../../config/db');

// Create a new coupon
const createCoupon = async (req, res) => {
  const { couponCode, discountAmount, discountInPercent, isActive } = req.body;

  try {
    const coupon = await prisma.coupon.create({
      data: {
        couponCode,
        discountAmount: parseInt(discountAmount),
        discountInPercent: parseFloat(discountInPercent),
        isActive,
      },
    });
    res.status(201).json(coupon);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Get all coupons
const getAllCoupons = async (req, res) => {
  try {
    const coupons = await prisma.coupon.findMany();
    res.status(200).json(coupons);
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Get coupons by id..........................................................
const getCouponById = async (req, res) => {
  try {
    const { couponId } = req.params;
    const coupons = await prisma.coupon.findUnique({
      where: {
        id: couponId,
      },
    });
    res.status(200).json(coupons);
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Update a coupon
const updateCoupon = async (req, res) => {
  const { couponId } = req.params;
  const { couponCode, discountAmount, discountInPercent, isActive } = req.body;

  try {
    const existingCoupon = await prisma.coupon.findUnique({
      where: { id: couponId },
    });

    if (!existingCoupon) {
      return res.status(404).json({ message: 'Coupon not found!' });
    }

    // Validate and parse inputs
    const parsedDiscountAmount = discountAmount ? parseInt(discountAmount) : 0;
    const parsedDiscountInPercent = discountInPercent
      ? parseFloat(discountInPercent)
      : 0.0;

    const updatedCoupon = await prisma.coupon.update({
      where: { id: couponId },
      data: {
        couponCode,
        discountAmount: parsedDiscountAmount,
        discountInPercent: parsedDiscountInPercent,
        isActive,
      },
    });

    const getCoupon = await prisma.coupon.findUnique({
      where: { id: couponId },
      include: { products: true },
    });

    const findProduct = await prisma.product.findMany({
      where: { couponId },
    });
    console.log('findProduct', findProduct);

    if (findProduct.length < 0) {
      return res.status(400).json({ message: 'Product not found' });
    }

    const updatedProductPrice = [];

    for (const productId of findProduct) {
      const existingProduct = await prisma.product.findUnique({
        where: { id: productId.id },
      });

      if (!existingProduct) {
        // Continue processing other products instead of returning early
        continue;
      }

      let newPrice = existingProduct.afterDiscountPrice ?? 0;
      let couponPrice = 0;
      console.log('newPrice', newPrice);
      if (getCoupon.isActive) {
        if (getCoupon.discountAmount) {
          // Apply discount amount and ensure it's not more than the current price
          const discountToApply = Math.min(
            getCoupon.discountAmount,
            existingProduct.afterDiscountPrice
          );

          if (existingProduct.couponPrice < discountToApply) {
            newPrice =
              existingProduct.afterDiscountPrice -
              (discountToApply - existingProduct.couponPrice);
          } else if (existingProduct.couponPrice > discountToApply) {
            newPrice =
              existingProduct.afterDiscountPrice +
              (existingProduct.couponPrice - discountToApply);
          }
          console.log('newPrice discountAmount', newPrice);

          couponPrice = discountToApply;
        } else if (getCoupon.discountInPercent) {
          // Apply discount percent and calculate accordingly
          const discountValue =
            (existingProduct.afterDiscountPrice * getCoupon.discountInPercent) /
            100;
          const discountToApply = Math.min(
            discountValue,
            existingProduct.afterDiscountPrice
          );

          if (existingProduct.couponPrice < discountToApply) {
            newPrice =
              existingProduct.afterDiscountPrice -
              (discountToApply - existingProduct.couponPrice);
          } else if (existingProduct.couponPrice > discountToApply) {
            newPrice =
              existingProduct.afterDiscountPrice +
              (existingProduct.couponPrice - discountToApply);
          }
          console.log('newPrice discountInPercent', newPrice);

          couponPrice = discountToApply;
        }
      }
      const updateProduct = await prisma.product.update({
        where: { id: existingProduct.id },
        data: {
          afterDiscountPrice: newPrice,
          couponId: getCoupon.isActive ? couponId : null,
          couponPrice: getCoupon.isActive ? parseFloat(couponPrice) : null,
        },
      });

      updatedProductPrice.push(updateProduct);
    }

    return res.status(200).json(updatedProductPrice);
  } catch (error) {
    console.error('Error updating coupon:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Delete a coupon
const deleteCoupon = async (req, res) => {
  const { couponId } = req.params;

  try {
    await prisma.coupon.delete({
      where: { id: couponId },
    });
    res.status(200).json({ message: 'Coupon deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Api to update product price using coupon code..............................................................................
const updateProductPriceUsingProductId = async (req, res) => {
  try {
    const { couponId, productList } = req.body;
    if (!Array.isArray(productList)) {
      return res.status(400).json({ message: 'ProductList is not an array!' });
    }

    const getCoupon = await prisma.coupon.findUnique({
      where: {
        id: couponId,
      },
    });
    console.log('getCoupon', getCoupon);
    if (!getCoupon) {
      return res.status(400).json({ message: 'Coupon not found!' });
    }

    const updatedProductPrice = [];
    for (const productId of productList) {
      const existingProduct = await prisma.product.findUnique({
        where: {
          id: productId,
        },
      });
      console.log('existingProduct', existingProduct);
      if (existingProduct.couponId !== null) {
        return res
          .status(400)
          .json({ message: 'Already applied coupon at this product!' });
      }
      let newPrice = 0;
      let couponPrice = 0;
      if (getCoupon.isActive) {
        if (getCoupon.discountAmount) {
          newPrice = Math.max(
            0,
            existingProduct.afterDiscountPrice - getCoupon.discountAmount
          );
          couponPrice = getCoupon.discountAmount;
          console.log('couponPrice discountAmount', couponPrice);
        } else if (getCoupon.discountInPercent) {
          newPrice = Math.max(
            0,
            existingProduct.afterDiscountPrice -
              (existingProduct.afterDiscountPrice *
                getCoupon.discountInPercent) /
                100
          );
          couponPrice =
            (existingProduct.afterDiscountPrice * getCoupon.discountInPercent) /
            100;
          console.log('couponPrice discountPrice', couponPrice);
        }
      }
      const updateProduct = await prisma.product.update({
        where: {
          id: productId,
        },
        data: {
          afterDiscountPrice: getCoupon.isActive
            ? newPrice
            : existingProduct.afterDiscountPrice,
          couponId: getCoupon.isActive ? couponId : null,
          couponPrice: getCoupon.isActive ? parseFloat(couponPrice) : null,
        },
      });
      updatedProductPrice.push(updateProduct);
    }
    return res.status(200).json(updatedProductPrice);
  } catch (error) {
    console.error('Error updating product price using coupon:', error);
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api to update product price using remove coupon id.........................................................................
const removeProductPriceUsingCouponId = async (req, res) => {
  try {
    const { productIds } = req.body;

    // Check if productIds is provided and is an array
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return res
        .status(400)
        .json({
          message: 'ProductIds are required and should be a non-empty array!',
        });
    }

    // Initialize an array to store the results of each update
    const updatedProducts = [];

    for (const productId of productIds) {
      // Find the product by its ID
      const existingProduct = await prisma.product.findUnique({
        where: { id: productId },
      });

      // Check if the product exists and has a coupon
      if (!existingProduct || existingProduct.couponId === null) {
        updatedProducts.push({
          productId,
          status: 'failed',
          message: !existingProduct
            ? 'Product not found!'
            : 'This product has no coupon!',
        });
        continue;
      }

      // Revert the product price to the original price stored in couponPrice
      const updateProduct = await prisma.product.update({
        where: { id: productId },
        data: {
          afterDiscountPrice:
            existingProduct.afterDiscountPrice + existingProduct.couponPrice,
          couponPrice: null,
          couponId: null,
        },
      });

      updatedProducts.push({
        productId,
        status: 'success',
        message: 'Coupon removed and price reverted!',
        product: updateProduct,
      });
    }

    return res.status(200).json({
      message: 'Coupon processing completed!',
      results: updatedProducts,
    });
  } catch (error) {
    console.error('Error removing coupon from products:', error);
    res.status(500).json({ message: 'Internal server error!' });
  }
};

module.exports = {
  createCoupon,
  getAllCoupons,
  getCouponById,
  updateCoupon,
  deleteCoupon,
  updateProductPriceUsingProductId,
  removeProductPriceUsingCouponId,
};
