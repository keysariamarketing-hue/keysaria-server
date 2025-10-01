const prisma = require('../../../config/db');

// Model function to generate sales report
const generateSalesReport = async (startDate, endDate, sandok) => {
  try {
    let orderData = [];
    let sandokOrderData = [];

    // Fetch regular orders if no Sandok-specific query is provided
    if (!sandok || sandok === 'false') {
      orderData = await prisma.newOrder.findMany({
        where: {
          orderOn: {
            gte: startDate ? new Date(startDate) : undefined,
            lte: endDate ? new Date(endDate) : undefined,
          },
          paymentStatus: 'DONE',
        },
        include: {
          orderItems: {
            include: {
              product: {
                select: {
                  productTitle: true,
                  afterDiscountPrice: true,
                },
              },
            },
          },
        },
      });
    }

    // Fetch Sandok orders if Sandok-specific query is provided or for both reports
    if (!sandok || sandok === 'true') {
      sandokOrderData = await prisma.sandokOrder.findMany({
        where: {
          orderOn: {
            gte: startDate ? new Date(startDate) : undefined,
            lte: endDate ? new Date(endDate) : undefined,
          },
          isCompleted: true,
        },
        include: {
          sandok: {
            include: {
              sandokProduct: {
                include: { product: true }, // Include Sandok products
              },
            },
          },
        },
      });
    }

    // Debugging: Log the results of the queries
    // console.log('Order Data:', orderData);
    // console.log('Sandok Order Data:', sandokOrderData);

    let totalSales = 0;
    let totalProductsSold = 0;
    let detailedReport = [];

    // Processing regular orders (myOrder)
    if (Array.isArray(orderData)) {
      orderData.forEach((order) => {
        if (order.orderItems) {
          const orderedItems = Array.isArray(order.orderItems)
            ? order.orderItems
            : [];
          totalSales += order.finalTotal || 0;
          // totalProductsSold += order.productQuantity || 0;

          orderedItems.forEach((item) => {
            console.log('product==========================>', item);
            detailedReport.push({
              orderId: order.id,
              transactionId: order.transactionId,
              customerId: order.customerId,
              productTitle: item.product.productTitle,
              productPrice: item.product.afterDiscountPrice || 0,
              quantity: item.productQuantity || 0,
              totalAmount: order.finalTotal || 0,
              orderDate: order.orderOn,
            });
          });
        }
      });
    }

    // Processing Sandok orders (sandokOrder)
    if (Array.isArray(sandokOrderData)) {
      sandokOrderData.forEach((order) => {
        if (
          order.sandok &&
          order.sandok.sandokProduct &&
          Array.isArray(order.sandok.sandokProduct) &&
          order.sandok.sandokProduct.length > 0
        ) {
          totalSales += order.totalPaymentSoldItems || 0;
          order.sandok.sandokProduct.forEach((product) => {
            // totalProductsSold += product.quantity || 0;

            detailedReport.push({
              orderId: order.id,
              transactionId: order.transactionId || null,
              customerId: order.customerId,
              productTitle: product.product.productTitle,
              productPrice: product.product.afterDiscountPrice,
              totalSoldItems: order.totalSoldItems || 0,
              totalAmount: order.totalPaymentSoldItems || 0,
              orderDate: order.orderOn,
            });
          });
        }
      });
    }

    // Return a summary and detailed report
    return {
      totalSales,
      // totalProductsSold,
      detailedReport,
    };
  } catch (error) {
    throw new Error('Error generating sales report: ' + error.message);
  }
};

// Controller function to get the sales report
const getSalesReport = async (req, res) => {
  try {
    // Extract query parameters for date filtering and Sandok filter (optional)
    const { startDate, endDate, sandok } = req.query;

    // Call model function to fetch report data with Sandok filter
    const salesReport = await generateSalesReport(startDate, endDate, sandok);

    console.log('Sales Report:', salesReport);

    // Return the report data
    res.status(200).json({
      success: true,
      message: 'Sales report generated successfully',
      salesReport,
    });
  } catch (error) {
    console.error('Error generating sales report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate sales report',
      error: error.message,
    });
  }
};

const getDashboardData = async (req, res) => {
  try {
    const staffCount = await prisma.user.count();

    // 2. Count customers
    const customerCount = await prisma.customer.count();

    // 3. Count categories
    const categoryCount = await prisma.categories.count();

    const collectionCount = await prisma.collection.count();

    // 4. Count products
    const productCount = await prisma.product.count();

    // 5. Count orders
    const orderCount = await prisma.newOrder.count();

    // 6. Count carts
    const cartCount = await prisma.myCart.count();

    // 7. Count wishlists
    const wishListCount = await prisma.wishlist.count();

    // 8. Count coupons
    const couponCount = await prisma.coupon.count();

    const exchangedProductsCount = await prisma.newOrderitem.count({
      where: { askedForExchange: true },
    });

    // Return JSON data
    return res.json({
      staff: staffCount,
      customer: customerCount,
      categories: categoryCount,
      collection: collectionCount,
      product: productCount,
      order: orderCount,
      cart: cartCount,
      wishList: wishListCount,
      coupon: couponCount,
      exchangedProducts: exchangedProductsCount,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return res.status(500).json({ error: "Server Error" });
  }
}

// Export the controller function
module.exports = {
  getSalesReport,
  getDashboardData
};
