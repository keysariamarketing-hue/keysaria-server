const prisma = require('../../config/db');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const {
  updateShipRocketOrder,
  getAllOrder,
  getAccessToken,
} = require('../../utils/shipRocketApi');

// Api to place a buy now order......................................................................................................
const buyNowOrder = async (req, res) => {
  let orderList = [];
  try {
    let {
      customerId,
      productList,
      subTotal,
      billingAddressId,
      shippingAddressId,
    } = req.body;

    console.log('req.body', req.body);
    subTotal = parseInt(subTotal);
    console.log('subTotal', subTotal);

    const transactionId = uuidv4();

    // Use `Promise.all` to handle asynchronous operations in the loop
    orderList = await Promise.all(
      productList.map(async (element) => {

        // check if product exists
        const product = await prisma.product.findUnique({
          where: {
            id: element.productId,
          },
        });

        if (!product) {
          return res.status(400).json({
            message: `Product with ID ${element.productId} not found`,
          });
        }

        // check product stock quantity
        const productStock = await prisma.productStock.findUnique({
          where: {
            id: element.productStockId,
          },
        });

        if (!productStock) {
          return res.status(400).json({
            message: `Product stock with ID ${element.productStockId} not found`,
          });
        }

        if (productStock.quantity < element.quantity) {
          return res.status(400).json({
            message: `Insufficient stock for product with ID ${element.productId}. Available stock: ${productStock.quantity}`,
          });
        }

        // create order
        const order = await prisma.myOrder.create({
          data: {
            transactionId,
            productList: {
              connect: {
                id: element.productId,
              },
            },
            customer: {
              connect: {
                id: customerId,
              },
            },
            billingAddress: {
              connect: {
                id: billingAddressId,
              },
            },
            shippingAddress: {
              connect: {
                id: shippingAddressId,
              },
            },
            productStock: {
              connect: {
                id: element.productStockId,
              },
            },
            subTotal: product.afterDiscountPrice * element.quantity,
            productQuantity: element.quantity,
          },
          include: {
            customer: true,
            productStock: true,
            shippingAddress: true,
            billingAddress: true,
          },
        });

        // Update the product stock

        await prisma.productStock.update({
          where: {
            id: element.productStockId,
          },
          data: {
            quantity: { decrement: parseInt(element.quantity) },
          },
        });

        // Get the my cart
        const findMyCart = await prisma.myCart.findMany({
          where: {
            customerId: customerId,
          },

        });
        // Update the my cart quantity
        for (const cartId of findMyCart) {
          await prisma.myCart.update({
            where: {
              id: cartId.id,
            },
            data: {
              quantity: {
                decrement: parseInt(element.quantity),
              },
            },
          });
        }
        return order;
      })
    );

    return res.status(200).send(orderList);
  } catch (error) {
    console.error('Error in buyNowOrder:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Api to get details of a buy order...........................................................................................
const getBuyOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Retrieve buy order details
    const productItem = await prisma.myOrder.findUnique({
      where: {
        id: orderId,
      },
      select: {
        customer: true,
        shippingAddress: true,
        billingAddress: true,
        status: true,
        productQuantity: true,
        paymentStatus: true,
        orderOn: true,
        productList: true,
        shipRocketOrderId: true,
        shipRocketAWBId: true,
        orderCancelRequest: true,
        orderReturnRequest: true,
      },
    });

    res.status(200).json(productItem);
  } catch (error) {
    // Handle internal server error
    console.log(error);
    res.status(500).json({
      message: 'Internal server error!',
    });
  }
};

// Api to update order status.................................................................................................
const updateOrderStatus = async (req, res) => {
  try {
    const orderId = req.params.id;
    const {
      quantity,
      fullName,
      phone,
      houseNo,
      street,
      address,
      landmark,
      pincode,
      city,
      state,
      shippingFullName,
      shippingPhone,
      shippingHouseNo,
      shippingStreet,
      shippingPincode,
      shippingLandmark,
      shippingCity,
      shippingState,
      shippingAddress,
    } = req.body;
    // Retrieve current order details
    const currentOrder = await prisma.myOrder.findFirst({
      where: {
        id: orderId,
      },
    });
    // Retrieve customer details
    const customer = await prisma.customer.findUnique({
      where: { id: currentOrder.customerId },
    });
    // Retrieve product details
    const product = await prisma.product.findUnique({
      where: { id: currentOrder.productId },
    });

    // Retrieve customer shipping address details
    const customerAddressDetails = await prisma.customer.findFirst({
      where: { id: customer.id },
      select: {
        fullName: true,
        phone: true,
        houseNo: true,
        street: true,
        pincode: true,
        landmark: true,
        city: true,
        state: true,
        address: true,
      },
    });

    // Update billing address details
    let billingAddressDetails;
    if (
      fullName ||
      phone ||
      houseNo ||
      street ||
      address ||
      landmark ||
      pincode ||
      city ||
      state
    ) {
      billingAddressDetails = await prisma.billingAddresses.update({
        where: {
          id: currentOrder.billingAddressId,
        },
        data: {
          fullName,
          phone,
          houseNo,
          street,
          address,
          landmark,
          pincode,
          city,
          state,
          type: 'Billing',
          customerId: customer.id,
        },
      });
    } else {
      billingAddressDetails = await prisma.addresses.update({
        where: {
          id: currentOrder.billingAddressId,
        },
        data: {
          ...customerAddressDetails,
          type: 'Billing',
          customerId: customer.id,
        },
      });
    }

    // Update shipping address details
    let shippingAddressDetails;
    if (
      shippingFullName ||
      shippingAddress ||
      shippingCity ||
      shippingHouseNo ||
      shippingLandmark ||
      shippingStreet ||
      shippingState ||
      shippingPincode ||
      shippingPhone
    ) {
      shippingAddressDetails = await prisma.shippingAddress.update({
        where: {
          id: currentOrder.shippingAddressId,
        },
        data: {
          fullName: shippingFullName,
          phone: shippingPhone,
          houseNo: shippingHouseNo,
          street: shippingStreet,
          address: shippingAddress,
          landmark: shippingLandmark,
          pincode: shippingPincode,
          city: shippingCity,
          state: shippingState,
          type: 'Shipping',
          customerId: customer.id,
        },
      });
    } else {
      shippingAddressDetails = await prisma.shippingAddress.update({
        where: {
          id: currentOrder.shippingAddressId,
        },
        data: {
          fullName: customerAddressDetails.fullName,
          phone: customerAddressDetails.phone,
          houseNo: customerAddressDetails.houseNo,
          street: customerAddressDetails.street,
          address: customerAddressDetails.address,
          landmark: customerAddressDetails.landmark,
          pincode: customerAddressDetails.pincode,
          city: customerAddressDetails.city,
          state: customerAddressDetails.state,
          type: 'Shipping',
          customerId: customer.id,
        },
      });
    }

    // Update order details
    const order = await prisma.myOrder.update({
      where: {
        id: orderId,
      },
      data: {
        productQuantity: quantity,
        customerId: customer.id,
        productId: product.id,
        billingAddressId: billingAddressDetails.id,
        shippingAddressId: shippingAddressDetails.id,
      },
      include: {
        shippingAddress: true,
        billingAddress: true,
        customer: true,
      },
    });

    // Update order status on ShipRocket
    const paymentSuccess = true;
    if (paymentSuccess) {
      const shipRocketResponse = await updateShipRocketOrder(
        order,
        shippingAddressDetails,
        billingAddressDetails
      );

      if (shipRocketResponse.success) {
        console.log(
          'Order successfully saved to ShipRocket:',
          shipRocketResponse.message
        );
      } else {
        console.error(
          'Failed to save order to ShipRocket:',
          shipRocketResponse.error
        );
      }
    }

    res.status(201).json(order);
  } catch (error) {
    // Handle internal server error
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Api to update order payment status................................................................................................
const upadteOrderPaymentStatus = async (req, res) => {
  try {
    const transactionId = req.params.id;

    // Update order payment status to "done"
    const Findorder = await prisma.myOrder.findMany({
      where: {
        transactionId: transactionId,
      },
    });
    if (Findorder.length === 0) {
      return res.status(400).json({
        message: `Order with the ID ${transactionId} not found`,
      });
    }
    for (const order of Findorder) {
      await prisma.myOrder.update({
        where: {
          id: order.id,
        },
        data: {
          paymentStatus: 'DONE',
        },
      });
    }
    res.status(200).json({ message: 'Payment status updated successfully' });
  } catch (error) {
    // Handle internal server error
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Api to get customer order details..............................................................................................
const customerAllOrders = async (req, res) => {
  // console.log(req);
  try {
    let { search, status, page, pageSize, orderBy, sortOrder } = req.query;
    page = Number(page) || 1;
    pageSize = Number(pageSize) || 10;
    const customerId = req.params.id;
    const orderDetails = await prisma.myOrder.findMany({
      where: {
        customerId: customerId,
        AND: [
          {
            status: status,
          },
          {
            productList: {
              productTitle: {
                startsWith: search,
                mode: 'insensitive',
              },
            },
          },
        ],
      },
      include: {
        shippingAddress: true,
        billingAddress: true,
        productList: true,
      },
      orderBy: orderBy
        ? { [orderBy]: sortOrder } // Sort by user-provided field
        : { orderOn: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    const totalOrders = await prisma.myOrder.count({
      where: {
        customerId: customerId,
      },
    });

    //if no order found return empty array.....
    if (totalOrders.length === 0) {
      return res.status(200).json({ getAllProducts: [] });
    }
    const totalPage = Math.ceil(totalOrders / pageSize);
    const lastPage = totalPage;
    if (page < 1 || page > totalPage) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid page number',
      });
    }

    res.status(200).json({
      orderDetails,
      totalOrders,
      totalPage,
      currentPage: page,
      pageSize,
      prev: page > 1 ? page - 1 : null,
      next: page < lastPage ? page + 1 : null,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api for customer to request order exchange...................................................................................
const customerOrderItemExchangeRequest = async (req, res) => {
  try {
    const { orderId, reason, description, customerId } = req.body;

    // Retrieve order
    const getOrder = await prisma.myOrder.findUnique({
      where: {
        id: orderId,
      },
    });

    // Check if order exists
    if (!getOrder) {
      return res.status(404).json({ message: 'order not found!' });
    }

    // Check if user is authorized to return the order
    if (getOrder.customerId !== customerId) {
      return res
        .status(404)
        .json({ message: 'You are not authorized to return this order!' });
    }

    // Check if order is already in return process
    if (getOrder.orderReturnRequest === true) {
      return res.status(404).json({ message: 'Order is in return process ' });
    }

    // Update order with return details
    const order = await prisma.myOrder.update({
      where: {
        id: orderId,
      },
      data: {
        orderReturnReason: reason,
        orderReturnDesc: description,
        orderReturnAttachment: req.body.fileUrls[0] || '',
        orderReturnRequest: true,
      },
    });
    res.status(200).json(order);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api to get ShipRocket access token.........................................................................................
const getShipRocketToken = async (req, res) => {
  try {
    const token = await getAccessToken();
    res.status(200).json(token);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api to generate invoice......................
const generateInvoice = async (req, res) => {
  try {
    const { orderId, token } = req.body;
    const ids = [orderId];
    const response = await axios.post(
      `https://apiv2.shiprocket.in/v1/external/orders/print/invoice`,
      {
        ids,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('response', response.data);
    res.status(200).json({
      message: 'Invoice printed successfully',
      response: response.data,
    });
  } catch (error) {
    console.error('Error generating Invoice:', error.message);
    res.status(500).json({ error: 'Failed to generating invoice' });
  }
};

// Exporting functions.........................................................................................................
module.exports = {
  buyNowOrder,
  getBuyOrder,
  updateOrderStatus,
  upadteOrderPaymentStatus,
  customerAllOrders,
  customerOrderItemExchangeRequest,
  getShipRocketToken,
  generateInvoice,
};
