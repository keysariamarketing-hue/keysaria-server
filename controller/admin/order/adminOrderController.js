const prisma = require('./../../../config/db');
const axios = require('axios');
const { createShipRocketOrder } = require('./../../../utils/shipRocketApi');

// Api to create a new order..................
const createNewOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Retrieve order details including shipping, billing, customer, and product list
    const order = await prisma.myOrder.findUnique({
      where: {
        id: orderId,
      },
      include: {
        shippingAddress: true,
        billingAddress: true,
        customer: true,
        productList: true,
        productStock: true,
      },
    });
    // Initialize arrays to store order product list and address details
    let orderProductList = [];
    let shippingAddressDetails = order.shippingAddress;
    let billingAddressDetails = order.billingAddress;

    // Iterate through product list to generate order product details
    let productList = order.productList;

    // Convert productList to array if it's not already
    if (!Array.isArray(productList)) {
      productList = [productList];
    }

    productList.forEach((element) => {
      // Generate random HSN (Harmonized System of Nomenclature) code
      min = Math.ceil(4000);
      max = Math.floor(5000);
      const randHSn = Math.floor(Math.random() * (max - min) + min);

      // Construct order product details
      orderProductList.push({
        name: element.productTitle,
        sku: element.styleCode + ':' + randHSn,
        units: order.productQuantity,
        selling_price: element.price,
        discount: element.discountPrice,
        tax: '',
        hsn: randHSn,
      });
    });

    const subTotal = order.subTotal;

    // console.log(orderId);
    // console.log(order);
    // console.log(orderProductList);
    // console.log(subTotal);
    // console.log(shippingAddressDetails);
    // console.log(billingAddressDetails);

    // Create order on ShipRocket platform
    const shipRocketResponse = await createShipRocketOrder(
      order,
      orderProductList,
      subTotal,
      shippingAddressDetails,
      billingAddressDetails
    );

    // // Check if order creation on ShipRocket was successful
    if (shipRocketResponse.success) {
      console.log(
        'Order successfully saved to ShipRocket:',
        shipRocketResponse.message
      );
    } else {
      // Handle error if order creation on ShipRocket fails
      console.error(
        'Failed to save order to ShipRocket:',
        shipRocketResponse.error
      );
      return res.status(500).json({ error: shipRocketResponse.error });
    }

    // Respond with success message
    res.status(200).send('Order created successfully');
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Api to retrieve all orders with optional filters and pagination.............
const getAllOrders = async (req, res) => {
  try {
    let {
      status,
      paymentStatus,
      page,
      pageSize,
      orderReturnRequest,
      orderReturnConfirm,
    } = req.query;

    console.log('query==', req.query);
    page = Number(page) || 1;
    pageSize = Number(pageSize) || 10;

    // Convert string query params to boolean if provided
    orderReturnRequest =
      orderReturnRequest === 'true'
        ? true
        : orderReturnRequest === 'false'
          ? false
          : undefined;
    orderReturnConfirm =
      orderReturnConfirm === 'true'
        ? true
        : orderReturnConfirm === 'false'
          ? false
          : undefined;

    // Get the total number of orders matching the filter conditions
    const totalOrders = await prisma.myOrder.count({
      where: {
        AND: [
          status !== '' ? { status: status } : {},
          paymentStatus !== '' ? { paymentStatus: paymentStatus } : {},
          orderReturnRequest !== undefined
            ? { orderReturnRequest: orderReturnRequest }
            : {},
          orderReturnConfirm !== undefined
            ? { orderReturnConfirm: orderReturnConfirm }
            : {},
        ],
      },
    });

    if (totalOrders === 0) {
      return res.status(200).json({ message: 'No orders found!' });
    }

    // Retrieve orders based on filters and pagination
    const getAllOrders = await prisma.myOrder.findMany({
      where: {
        AND: [
          status !== '' ? { status: status } : {},
          paymentStatus !== '' ? { paymentStatus: paymentStatus } : {},
          orderReturnRequest !== undefined
            ? { orderReturnRequest: orderReturnRequest }
            : {},
          orderReturnConfirm !== undefined
            ? { orderReturnConfirm: orderReturnConfirm }
            : {},
        ],
      },
      orderBy: {
        createdAt: "desc", // Change to "asc" for ascending order
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        billingAddress: true,
        shippingAddress: true,
        customer: true,
        productList: true,
        productStock: true,
      },
    });

    // Calculate pagination details
    const totalPage = Math.ceil(totalOrders / pageSize);
    const lastPage = totalPage;

    // If no orders are found, return an empty array
    if (getAllOrders.length === 0) {
      return res.status(200).json({ getAllOrders: [] });
    }

    // Validate the page number
    if (page < 1 || page > totalPage) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid page number',
      });
    }

    // Send the response with orders and pagination details
    res.status(200).json({
      message: 'Get All Orders Successfully!',
      getAllOrders,
      totalPage,
      totalOrders,
      currentPage: page,
      pageSize,
      prev: page > 1 ? page - 1 : null,
      next: page < lastPage ? page + 1 : null,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: 'Internal Server Error!', error: error.message });
  }
};

// Api to retrieve an order by ID..............
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    // Retrieve order by ID
    const order = await prisma.myOrder.findUnique({
      where: { id: id },
    });

    // Respond with the order
    res.status(200).send(order);
  } catch (error) {
    // Handle internal server error
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Api to assign a courier to an order..........
const assignCourierToOrder = async (req, res) => {
  const { orderId, courierId } = req.params;
  try {
    // Update order with the assigned courier
    const order = await prisma.myOrder.update({
      where: { id: orderId },
      data: {
        shipRocketCourierId: courierId,
      },
    });

    // Respond with the updated order
    res.status(200).send(order);
  } catch (error) {
    // Handle internal server error
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Api to update order status...............
const orderStatusUpdate = async (req, res) => {
  const { orderId, status } = req.body;
  try {
    // Update order status
    const order = await prisma.myOrder.update({
      where: { id: orderId },
      data: {
        status: status,
      },
    });

    // Respond with the updated order
    res.status(200).send(order);
  } catch (error) {
    // Handle internal server error
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

// Api to set ShipRocket values for an order.................
const orderSetShipRocketValues = async (req, res) => {
  try {
    const {
      orderId,
      shipRocketOrderId,
      shipRocketShipmentId,
      shipRocketTrackId,
      shipRocketCourierId,
      shipRocketAWBId,
    } = req.body;
    console.log('orderSetShipRocketValues', req.body);
    // Update order with ShipRocket values
    await prisma.myOrder.update({
      where: {
        id: orderId,
      },
      data: {
        shipRocketOrderId: shipRocketOrderId
          ? shipRocketOrderId?.toString()
          : null,
        shipRocketShipmentId: shipRocketShipmentId
          ? shipRocketShipmentId?.toString()
          : null,
        shipRocketTrackId: shipRocketTrackId
          ? shipRocketTrackId?.toString()
          : null,
        shipRocketCourierId: shipRocketCourierId
          ? shipRocketCourierId?.toString()
          : null,
        shipRocketAWBId: shipRocketAWBId ? shipRocketAWBId?.toString() : null,
      },
    });

    // Respond with success message
    res.status(200).json({ message: 'Success' });
  } catch (error) {
    // Handle internal server error
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api to create a shipment.....................
const createShipment = async (req, res) => {
  const { shipmentID, courierId, token } = req.body;
  console.log('createShipment', req.body);
  try {
    const response = await axios.post(
      `https://apiv2.shiprocket.in/v1/external/courier/assign/awb`,
      {
        shipment_id: shipmentID,
        courier_id: courierId,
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
      message: 'Shipment created successfully',
      response: response.data,
    });
  } catch (error) {
    if (error.response) {
      console.error('Error response data:', error.response.data);
      res.status(error.response.status).json({ error: error.response.data });
    } else {
      console.error('Error creating shipment:', error.message);
      res.status(500).json({ error: 'Failed to create shipment' });
    }
  }
};

//api to track shipment....................
const getShipmentTrack = async (req, res) => {
  const { awb_code, token } = req.body;
  console.log('getShipmentTrack', awb_code);
  try {
    const response = await axios.get(
      `https://apiv2.shiprocket.in/v1/external/courier/track/awb/${parseInt(
        awb_code
      )}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      }
    );
    // console.log('response', response.data);
    res.status(200).json({
      message: 'Shipment track fetched successfully',
      response: response.data,
    });
  } catch (error) {
    console.log('error', error);
  }
};

// schedule pickup...................
const schedulePickup = async (req, res) => {
  const { pickup_date, token, shipment_id } = req.body;
  try {
    const response = await axios.post(
      `https://apiv2.shiprocket.in/v1/external/courier/generate/pickup`,
      {
        shipment_id,
        pickup_date,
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
      message: 'Pickup scheduled successfully',
      response: response.data,
    });
  } catch (error) {
    console.error('Error scheduling pickup:', error.message);
    res.status(500).json({ error: 'Failed to schedule pickup' });
  }
};

const generateManifest = async (req, res) => {
  const { token, shipment_id } = req.body;
  try {
    const response = await axios.post(
      `https://apiv2.shiprocket.in/v1/external/manifests/generate`,
      {
        shipment_id,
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
      message: 'Manifest generated successfully',
      response: response.data,
    });
  } catch (error) {
    if (error.response.data.status_code === 400) {
      res.status(400).json({ error: error.response.data.message });
    } else {
      console.error('Error generating manifest:', error);
      res.status(500).json({ error: 'Failed to generate manifest' });
    }
  }
};

// Api to print manifest.....................
const printManifest = async (req, res) => {
  const { token, shipment_id } = req.body;
  try {
    const response = await axios.post(
      `https://apiv2.shiprocket.in/v1/external/manifests/print`,
      {
        shipment_id,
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
      message: 'Manifest printed successfully',
      response: response.data,
    });
  } catch (error) {
    console.error('Error printing manifest:', error.message);
    res.status(500).json({ error: 'Failed to print manifest' });
  }
};

const generateLabel = async (req, res) => {
  const { token, shipment_id } = req.body;
  try {
    const response = await axios.post(
      `https://apiv2.shiprocket.in/v1/external/courier/generate/label`,
      {
        shipment_id: [shipment_id],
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
      message: 'Label printed successfully',
      response: response.data,
    });
  } catch (error) {
    console.error('Error printing Label:', error.message);
    res.status(500).json({ error: 'Failed to print Label' });
  }
};

// Exporting functions
module.exports = {
  assignCourierToOrder,
  createNewOrder,
  getAllOrders,
  getOrderById,
  orderStatusUpdate,
  orderSetShipRocketValues,
  createShipment,
  getShipmentTrack,
  schedulePickup,
  generateManifest,
  printManifest,
  generateLabel,
};
