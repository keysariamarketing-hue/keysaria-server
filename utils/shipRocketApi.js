const axios = require('axios');
const prisma = require('./../config/db');

// Variables to store ShipRocket access token and expiry timestamp
let accessToken = null;
let tokenExpiryTimestamp = null;

// Api to generate ShipRocket access token............................................................................................
async function generateAccessToken() {
  try {
    const response = await axios.post(
      'https://apiv2.shiprocket.in/v1/external/auth/login',
      {
        email: process.env.SHIP_ROCKET_EMAIL,
        password: process.env.SHIP_ROCKET_PASSWORD,
      }
    );

    console.log("========== SHIPROCKET API KEY ============");
    console.log(response);

    // Set access token and expiry timestamp
    accessToken = response.data.token;
    tokenExpiryTimestamp = Date.now() + 10 * 24 * 60 * 60 * 1000; // 10 days expiration
  } catch (error) {
    console.error('Error generating access token:', error.message);
    throw error;
  }
}

// Api to get ShipRocket access token.......................................................................................
async function getAccessToken() {
  if (!accessToken || Date.now() > tokenExpiryTimestamp) {
    await generateAccessToken();
  }
  return accessToken;
}

// Api to create a ShipRocket order............................................................................................
// const createShipRocketOrder = async (
//   order,
//   orderProductList,
//   subTotal,
//   shippingAddressDetails,
//   billingAddressDetails
// ) => {
//   try {
//     // Check if order contains customer information
//     if (!order.customer) {
//       console.error(
//         'Order object does not contain customer information:',
//         order
//       );
//       return {
//         success: false,
//         error: 'Order object is missing customer information',
//       };
//     }

//     console.log("=========== CHECK 1 =============");


//     // Destructure customer details
//     const { fullName, phone } = order.customer;
//     // Check if customer information is complete
//     if (!fullName || !phone) {
//       console.error(
//         'Customer information is incomplete or missing:',
//         order.customer
//       );
//       return {
//         success: false,
//         error: 'Customer information is incomplete or missing',
//       };
//     }

//     console.log("============= CHECK 2 =============== ");

//     // ShipRocket API endpoint and access token
//     const shipRocketApiKey = await getAccessToken();
//     const shipRocketEndpoint =
//       'https://apiv2.shiprocket.in/v1/external/orders/create/adhoc';

//     console.log("============= CHECK 3 =============== ");
//     console.log(shipRocketApiKey);
//     console.log(tokenExpiryTimestamp);

//     // ShipRocket order data
//     const shipRocketOrderData = {
//       order_id: order.id,
//       order_date: order.orderOn,
//       pickup_location: 'Primary',
//       channel_id: '',
//       comment: 'Shiv fabrication',
//       billing_customer_name: billingAddressDetails.fullName || '',
//       billing_last_name: '',
//       billing_address: billingAddressDetails.address || '',
//       billing_address_2: billingAddressDetails.address || '',
//       billing_city: billingAddressDetails.city || '',
//       billing_pincode: billingAddressDetails.pincode || '',
//       billing_state: billingAddressDetails.state || '',
//       billing_country: 'India',
//       billing_email: billingAddressDetails.email,
//       billing_phone: parseInt(billingAddressDetails.phone) || '',
//       shipping_is_billing: true,
//       shipping_customer_name: shippingAddressDetails.fullName || '',
//       shipping_last_name: '',
//       shipping_address: shippingAddressDetails.shippingAddress,
//       shipping_address_2: '',
//       shipping_city: shippingAddressDetails.shippingCity || '',
//       shipping_pincode: shippingAddressDetails.shippingPincode || '',
//       shipping_country: 'India',
//       shipping_state: shippingAddressDetails.shippingState,
//       shipping_email: shippingAddressDetails.email || '',
//       shipping_phone: parseInt(shippingAddressDetails.shippingPhone) || '',
//       order_items: orderProductList,
//       payment_method: 'Prepaid',
//       shipping_charges: 0,
//       giftwrap_charges: 0,
//       transaction_charges: 0,
//       total_discount: 0,
//       sub_total: subTotal,
//       length: 10,
//       breadth: 15,
//       height: 20,
//       weight: 2.5,
//     };

//     console.log("================== SHIPROCKET ORDER DATA =================");
//     console.log(shipRocketOrderData);

//     // Make API request to create order
//     const shipRocketResponse = await axios.post(
//       shipRocketEndpoint,
//       shipRocketOrderData,
//       {
//         headers: {
//           'Content-Type': 'application/json',
//           Authorization: `Bearer ${shipRocketApiKey}`,
//         },
//       }
//     );
//     console.log('shipRocketResponse', shipRocketResponse.data);

//     await prisma.myOrder.update({
//       where: { id: order.id },
//       data: {
//         shipRocketOrderId: shipRocketResponse.data.order_id
//           ? shipRocketResponse.data.order_id.toString()
//           : '',
//         shipRocketShipmentId: shipRocketResponse.data.shipment_id
//           ? shipRocketResponse.data.shipment_id.toString()
//           : '',
//         shipRocketTrackId: '',
//         shipRocketCourierId: shipRocketResponse.data.courier_company_id
//           ? shipRocketResponse.data.courier_company_id.toString()
//           : '',
//       },
//     });

//     return {
//       success: true,
//       shipRocketResponse,
//       message: 'Order created successfully',
//     };
//   } catch (error) {
//     console.error('ShipRocket API request failed:', error);
//     return { success: false, error: error };
//   }
// };
const createShipRocketOrder = async (
  order,
  orderProductList,
  subTotal,
  shippingAddressDetails,
  billingAddressDetails
) => {
  try {
    if (!order.customer) {
      console.error("Missing customer info:", order);
      return { success: false, error: "Customer info missing" };
    }

    const { fullName, phone } = order.customer;
    if (!fullName || !phone) {
      console.error("Customer info incomplete:", order.customer);
      return { success: false, error: "Incomplete customer info" };
    }

    const shipRocketApiKey = await getAccessToken();
    const shipRocketEndpoint = "https://apiv2.shiprocket.in/v1/external/orders/create/adhoc";

    const orderDateFormatted = new Date(order.orderOn).toISOString().replace("T", " ").slice(0, 19);

    // Validate product list
    orderProductList.forEach((item) => {
      if (!item.sku || !item.name || !item.selling_price || !item.units) {
        throw new Error("Missing required fields in order items");
      }
    });

    const shipRocketOrderData = {
      order_id: order.id,
      order_date: orderDateFormatted,
      pickup_location: "Primary",
      channel_id: "", // Must be explicitly set to empty string
      comment: "Shiv fabrication",

      // Billing Details
      billing_customer_name: billingAddressDetails.fullName || "",
      billing_last_name: "",
      billing_address: billingAddressDetails.address || "",
      billing_address_2: billingAddressDetails.address || "",
      billing_city: billingAddressDetails.city || "",
      // billing_pincode: billingAddressDetails.pincode ? billingAddressDetails.pincode.toString() : "",
      billing_pincode: "202001",
      billing_state: billingAddressDetails.state || "",
      billing_country: "India",
      billing_email: billingAddressDetails.email || "",
      // billing_phone: billingAddressDetails.phone ? billingAddressDetails.phone.toString() : "",
      billing_phone: "8279468614",

      // Shipping Details
      shipping_is_billing: true,
      shipping_customer_name: shippingAddressDetails.fullName || "",
      shipping_last_name: "",
      shipping_address: shippingAddressDetails.shippingAddress || "",
      shipping_address_2: "",
      shipping_city: shippingAddressDetails.shippingCity || "",
      shipping_pincode: shippingAddressDetails.shippingPincode ? shippingAddressDetails.shippingPincode.toString() : "",
      shipping_state: shippingAddressDetails.shippingState || "",
      shipping_country: "India",
      shipping_email: shippingAddressDetails.email || "",
      shipping_phone: shippingAddressDetails.shippingPhone ? shippingAddressDetails.shippingPhone.toString() : "",

      // Order Items
      order_items: orderProductList.map((item) => ({
        name: item.name,
        sku: item.sku,
        units: item.units,
        selling_price: item.selling_price,
        discount: item.discount || 0,
        tax: "",
        hsn: item.hsn,
      })),

      payment_method: "Prepaid",
      shipping_charges: 0,
      giftwrap_charges: 0,
      transaction_charges: 0,
      total_discount: 0,
      sub_total: subTotal,

      // Dimensions
      length: order.length || 100,
      breadth: order.breadth || 150,
      height: order.height || 200,
      weight: order.weight || 25,
    };

    console.log("🚀 ShipRocket Order Data:", shipRocketOrderData);

    // Make API request
    const shipRocketResponse = await axios.post(shipRocketEndpoint, shipRocketOrderData, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${shipRocketApiKey}`,
      },
    });

    console.log("✅ ShipRocket Response:", shipRocketResponse.data);

    // Save ShipRocket order ID
    await prisma.myOrder.update({
      where: { id: order.id },
      data: {
        shipRocketOrderId: shipRocketResponse.data.order_id?.toString() || "",
        shipRocketShipmentId: shipRocketResponse.data.shipment_id?.toString() || "",
        shipRocketTrackId: "",
        shipRocketCourierId: shipRocketResponse.data.courier_company_id?.toString() || "",
      },
    });

    return { success: true, shipRocketResponse, message: "Order created successfully" };
  } catch (error) {
    console.error("❌ ShipRocket API request failed:", error.response?.data || error.message);
    return { success: false, error: error.response?.data || error.message };
  }
};


// TODO
// Api to update a ShipRocket order..............................................................................................
const updateShipRocketOrder = async (
  order,
  shippingAddressDetails,
  billingAddressDetails
) => {
  try {
    // Check if order contains ShipRocket order ID
    if (!order.shipRocketOrderId) {
      console.error(
        'Order object does not contain ShipRocket order ID:',
        order
      );
      return {
        success: false,
        error: 'Order object is missing ShipRocket order ID',
      };
    }

    // Destructure customer details
    const { fullName, phone } = order.customer;

    // Check if customer information is complete
    if (!fullName || !phone) {
      console.error(
        'Customer information is incomplete or missing:',
        order.customer
      );
      return {
        success: false,
        error: 'Customer information is incomplete or missing',
      };
    }

    // ShipRocket API endpoint and access token
    const shipRocketEndpoint =
      'https://apiv2.shiprocket.in/v1/external/orders/update/adhoc';
    const shipRocketApiKey = await getAccessToken();

    // ShipRocket order data
    const shipRocketOrderData = {
      // Populate order data here
    };

    // Make API request to update order
    const shipRocketResponse = await axios.post(
      shipRocketEndpoint,
      shipRocketOrderData,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${shipRocketApiKey}`,
        },
      }
    );

    return {
      success: true,
      shipRocketResponse,
      message: 'Order updated successfully',
    };
  } catch (error) {
    console.error('ShipRocket API request failed:', error);
    return { success: false, error: error };
  }
};

// Api to retrieve all orders from ShipRocket.......................................................................................
const getAllOrder = async () => {
  try {
    // ShipRocket API endpoint and access token
    const shipRocketApiKey = await getAccessToken();
    const shipRocketEndpoint = 'https://apiv2.shiprocket.in/v1/external/orders';

    // API request to retrieve all orders
    const response = await axios.get(shipRocketEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${shipRocketApiKey}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error(error);
    return null;
  }
};

module.exports = {
  createShipRocketOrder,
  updateShipRocketOrder,
  getAllOrder,
  getAccessToken,
};
