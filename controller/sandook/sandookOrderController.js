const prisma = require('../../config/db');
const { v4: uuidv4 } = require('uuid');

// Create a new SandokOrder
const createSandokOrder = async (req, res) => {
  try {
    const {
      sandokId,
      timeSlot,
      billingAdressesId,
      shippingAddressId,
      timeSlotId,
      date,
    } = req.body;

    if (
      !sandokId ||
      !billingAdressesId ||
      !shippingAddressId ||
      !timeSlotId ||
      !date
    ) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    // Find the Sandok (basket)
    const findSandook = await prisma.sandok.findUnique({
      where: { id: sandokId },
      include: {
        sandokProduct: {
          include: {
            product: true,
            productStock: true,
          },
        },
      },
    });

    // Fetch the selected time slot
    const selectedTimeSlot = await prisma.timeSlot.findUnique({
      where: { id: timeSlotId },
    });

    if (!selectedTimeSlot) {
      return res
        .status(404)
        .json({ success: false, message: 'Time slot not found' });
    }

    const orderDate = new Date(date);

    // Check if there's already a TimeSlotOrderRecord for this time slot and date
    let timeSlotOrderRecord = await prisma.timeSlotOrderRecord.findFirst({
      where: {
        timeSlotDate: orderDate,
        slotName: selectedTimeSlot.slotName,
      },
    });

    if (!timeSlotOrderRecord) {
      // If no record exists for this date, create a new one
      timeSlotOrderRecord = await prisma.timeSlotOrderRecord.create({
        data: {
          slotName: selectedTimeSlot.slotName,
          timeSlotDate: orderDate,
          maxOrders: selectedTimeSlot.maxOrders,
          currentOrders: 0,
          isAvailable: true,
        },
      });
    }

    // Check if the time slot is full for the given date
    if (timeSlotOrderRecord.currentOrders >= timeSlotOrderRecord.maxOrders) {
      return res.status(400).json({
        success: false,
        message: 'Time slot is fully booked for this date.',
      });
    }

    // Generate a transaction ID for this order
    const transactionId = uuidv4();

    // Create the Sandok order
    const newSandokOrder = await prisma.sandokOrder.create({
      data: {
        transactionId,
        sandokId,
        timeSlot,
        billingAdressesId,
        shippingAddressId,
        customerId: findSandook.customerId,
        timeSlotId,
        timeSlotDate: orderDate,
        timeSlotOrderRecordId: timeSlotOrderRecord.id,
        convenienceCharge: 250,
      },
    });

    // Decrement stock for each product in the Sandok
    for (const sandokProduct of findSandook.sandokProduct) {
      let a = await prisma.productStock.update({
        where: { id: sandokProduct.productStock.id },
        data: {
          quantity:
            sandokProduct.productStock.quantity - sandokProduct.quantity,
        },
      });
      console.log('product stoct details', a);
    }

    // Increment the current orders count in both TimeSlot and TimeSlotOrderRecord
    const updatedCurrentOrders = timeSlotOrderRecord.currentOrders + 1;

    await prisma.timeSlot.update({
      where: { id: timeSlotId },
      data: {
        currentOrders: updatedCurrentOrders,
        isAvailable:
          updatedCurrentOrders < selectedTimeSlot.maxOrders ? true : false,
      },
    });

    // Update the TimeSlotOrderRecord
    await prisma.timeSlotOrderRecord.update({
      where: { id: timeSlotOrderRecord.id },
      data: {
        currentOrders: updatedCurrentOrders,
        isAvailable:
          updatedCurrentOrders < timeSlotOrderRecord.maxOrders ? true : false,
      },
    });

    // Reset currentOrders for the next day if today's max orders are reached
    if (updatedCurrentOrders >= timeSlotOrderRecord.maxOrders) {
      const nextDay = new Date(orderDate);
      nextDay.setDate(nextDay.getDate() + 1);

      await prisma.timeSlot.update({
        where: { id: timeSlotId },
        data: {
          currentOrders: 0,
          isAvailable: true,
        },
      });

      await prisma.timeSlotOrderRecord.create({
        data: {
          slotName: selectedTimeSlot.slotName,
          timeSlotDate: nextDay,
          maxOrders: selectedTimeSlot.maxOrders,
          currentOrders: 0,
          isAvailable: true,
        },
      });
    }
    res.status(201).json({
      success: true,
      message: 'Sandok order created successfully!',
      sandokOrder: newSandokOrder,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Get all SandokOrders
const getAllSandokOrders = async (req, res) => {
  try {
    const sandokOrders = await prisma.sandokOrder.findMany({
      include: {
        sandok: {
          include: {
            sandokProduct: {
              include: {
                product: true,
                productStock: true,
              },
            },
          },
        },

        billingAdresses: true,
        shippingAddress: true,
        customer: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json(sandokOrders);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Get a single SandokOrder by ID
const getSandokOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const sandokOrder = await prisma.sandokOrder.findUnique({
      where: { id },
      include: {
        sandok: {
          include: {
            sandokProduct: {
              include: {
                product: true,
                productStock: true,
              },
            },
          },
        },
        billingAdresses: true,
        shippingAddress: true,
      },
    });

    if (!sandokOrder) {
      return res.status(404).json({ message: 'SandokOrder not found!' });
    }

    res.status(200).json(sandokOrder);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

//get sandook by customer id..............
const getSandokOrderByCustomerId = async (req, res) => {
  try {
    const { customerId } = req.params;

    console.log(customerId);
    const sandokOrder = await prisma.sandokOrder.findMany({
      where: { customerId },
      include: {
        sandok: {
          include: {
            sandokProduct: {
              include: {
                product: true,
                productStock: true,
              },
            },
          },
        },
        billingAdresses: true,
        shippingAddress: true,
      },
    });

    if (!sandokOrder) {
      return res.status(404).json({ message: 'SandokOrder not found!' });
    }

    res.status(200).json(sandokOrder);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Update a SandokOrder by ID
const updateSandokOrder = async (req, res) => {
  const { orderId, returnedProducts } = req.body;

  try {
    if (!orderId || !returnedProducts) {
      return res
        .status(400)
        .json({ message: 'Order ID and returned products are required.' });
    }

    // Fetch the SandokOrder and the associated products
    const findSandook = await prisma.sandokOrder.findUnique({
      where: { id: orderId },
      include: {
        sandok: true,
      },
    });

    if (!findSandook) {
      return res.status(404).json({ message: 'SandokOrder not found' });
    }

    // Fetch all sandokProducts related to the sandok
    const sandokProducts = await prisma.sandokProduct.findMany({
      where: {
        sandokId: findSandook.sandokId,
      },
      include: {
        product: true,
      },
    });

    // Handle case where no products are returned (skip stock update)
    if (returnedProducts.length === 0) {
      const totalPaymentSoldItems = sandokProducts.reduce((total, products) => {
        return total + products.product.afterDiscountPrice * products.quantity;
      }, 0);

      const totalSoldItems = sandokProducts.reduce((total, product) => {
        return total + product.quantity;
      }, 0);

      const updatedSandokOrder = await prisma.sandokOrder.update({
        where: { id: orderId },
        data: {
          totalReturnedItems: 0,
          totalSoldItems,
          isCompleted: true,
          totalPaymentSoldItems,
        },
      });

      return res.status(200).json(updatedSandokOrder);
    } else {
      // Handle returned products
      const returnedProductIds = returnedProducts.map(
        (product) => product.productId
      );

      const productsToDecrement = sandokProducts.filter(
        (product) => !returnedProductIds.includes(product.productId)
      );

      // Loop through returned products to increment stock using productStockId
      const stockUpdatePromises = returnedProducts.map(
        async ({ productId, productStockId, quantity }) => {
          const existingReturnedProduct =
            await prisma.returnedProduct.findFirst({
              where: {
                sandokOrderId: orderId,
                productId,
              },
            });

          // If the product was already returned, update the return quantity
          if (existingReturnedProduct) {
            await prisma.returnedProduct.update({
              where: { id: existingReturnedProduct.id },
              data: { quantity: { increment: quantity } },
            });
          } else {
            // If it's the first time the product is being returned
            await prisma.returnedProduct.create({
              data: {
                sandokOrderId: orderId,
                productId,
                quantity,
              },
            });
          }

          // Increment the stock using productStockId based on returned quantity
          if (productStockId && quantity > 0) {
            await prisma.productStock.update({
              where: { id: productStockId },
              data: {
                quantity: { increment: quantity }, // Increment stock
              },
            });
          }
        }
      );

      await Promise.all(stockUpdatePromises);

      // Decrement stock for products that were not returned
      const nonReturnedStockUpdatePromises = productsToDecrement.map(
        async (product) => {
          const productStock = await prisma.productStock.findFirst({
            where: { id: product.productStockId },
          });

          if (productStock) {
            return prisma.productStock.update({
              where: { id: productStock.id },
              data: { quantity: { decrement: product.quantity } },
            });
          }
        }
      );

      await Promise.all(nonReturnedStockUpdatePromises);

      // Calculate total price of all products
      const totalPriceOfAllProducts = sandokProducts.reduce(
        (total, product) => {
          return total + product.product.afterDiscountPrice * product.quantity;
        },
        0
      );

      // Calculate total price of returned products
      const totalPriceOfReturnedProducts = returnedProducts.reduce(
        (total, returnedProduct) => {
          const sandokProduct = sandokProducts.find(
            (p) => p.productId === returnedProduct.productId
          );
          return (
            total +
            (sandokProduct
              ? sandokProduct.product.afterDiscountPrice *
              returnedProduct.quantity
              : 0)
          );
        },
        0
      );

      // Calculate total payment for sold items (products not returned)
      const totalPaymentSoldItems =
        totalPriceOfAllProducts - totalPriceOfReturnedProducts;

      // Calculate total sold items (not returned)
      const totalSoldItems = sandokProducts.reduce((total, product) => {
        const returnedProduct = returnedProducts.find(
          (returned) => returned.productId === product.productId
        );
        const returnedQuantity = returnedProduct ? returnedProduct.quantity : 0;
        return total + (product.quantity - returnedQuantity);
      }, 0);

      // Update the SandokOrder with calculated values
      const updatedSandokOrder = await prisma.sandokOrder.update({
        where: { id: orderId },
        data: {
          totalReturnedItems: {
            increment: returnedProducts.reduce(
              (acc, product) => acc + product.quantity,
              0
            ),
          },
          totalPaymentSoldItems,
          totalSoldItems,
          isCompleted: true,
        },
      });

      return res.status(200).json(updatedSandokOrder);
    }
  } catch (error) {
    console.error('Error updating SandokOrder:', error);
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

// Delete a SandokOrder by ID
const deleteSandokOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedSandokOrder = await prisma.sandokOrder.delete({
      where: { id },
    });

    res.status(200).json(deletedSandokOrder);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!', error });
  }
};

const cancelSandookOrderByCustomer = async (req, res) => {
  const { orderId } = req.params;

  try {
    // Step 1: Validate the input (check if orderId is provided)
    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required.' });
    }

    // Step 2: Fetch the SandokOrder by ID
    const sandokOrder = await prisma.sandokOrder.findUnique({
      where: { id: orderId },
    });

    // Step 3: Check if the SandokOrder exists
    if (!sandokOrder) {
      return res.status(404).json({ message: 'SandokOrder not found.' });
    }

    // Step 4: Check if the order is already completed
    if (sandokOrder.isCompleted) {
      return res
        .status(400)
        .json({ message: 'Order has been completed and cannot be cancelled.' });
    }

    // Step 5: Check if a cancellation request has already been made
    if (sandokOrder.orderCancelRequest) {
      return res
        .status(400)
        .json({ message: 'Order cancellation request already submitted.' });
    }

    // Step 6: Proceed with the cancellation request
    const updatedSandokOrder = await prisma.sandokOrder.update({
      where: { id: orderId },
      data: { orderCancelRequest: true, updatedAt: new Date() },
    });

    // Step 7: Return success response
    return res.status(200).json({
      message: 'Cancellation request submitted successfully.',
      order: updatedSandokOrder,
    });
  } catch (error) {
    console.error('Error cancelling SandokOrder:', error);

    // Step 8: Handle database errors or unexpected failures
    return res.status(500).json({
      message: 'Internal server error while cancelling the order.',
      error,
    });
  }
};

//admin cancel order.............
const adminUpdateOrderStatus = async (req, res) => {
  const { orderId, status } = req.body;
  console.log('orderId', orderId);

  try {
    const sandokOrder = await prisma.sandokOrder.findUnique({
      where: { id: orderId },
    });

    if (!sandokOrder) {
      return res.status(404).json({ message: 'SandokOrder not found.' });
    }

    const updatedSandokOrder = await prisma.sandokOrder.update({
      where: { id: orderId },
      data: { status: status, updatedAt: new Date() },
    });

    res.status(200).json(updatedSandokOrder);
  } catch (error) {
    console.error('Error updating SandokOrder status:', error);

    // Step 8: Handle database errors or unexpected failures
    return res.status(500).json({
      message: 'Internal server error while updating the order status.',
      error,
    });
  }
};

const updateConvenienceChargeStatus = async (req, res) => {
  const { transactionId, status } = req.body;
  console.log('transactionId', transactionId);

  try {
    const sandokOrder = await prisma.sandokOrder.findUnique({
      where: { transactionId: transactionId },
    });

    if (!sandokOrder) {
      return res.status(404).json({ message: 'SandokOrder not found.' });
    }

    const updatedSandokOrder = await prisma.sandokOrder.update({
      where: { transactionId: transactionId },
      data: { isConvenienceChargePaid: status, updatedAt: new Date() },
    });

    res.status(200).json(updatedSandokOrder);
  } catch (error) {
    console.error('Error updating SandokOrder status:', error);
    return res.status(500).json({
      message: 'Internal server error while updating the order status.',
      error,
    });
  }
};

module.exports = {
  createSandokOrder,
  getAllSandokOrders,
  getSandokOrderById,
  updateSandokOrder,
  deleteSandokOrder,
  getSandokOrderByCustomerId,
  cancelSandookOrderByCustomer,
  adminUpdateOrderStatus,
  updateConvenienceChargeStatus
};
