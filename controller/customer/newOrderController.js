const { default: axios } = require("axios");
const { getAccessToken } = require("../../utils/shipRocketApi");
const prisma = require("../../config/db");
const { v4: uuidv4 } = require('uuid');

const createNewOrder = async (req, res) => {
    try {
        const {
            customerId,
            orderItems, // array of order item details
            subTotal,
            couponCode, // optional; if you want to support coupon at the order level
            billingAddressId,
            shippingAddressId,
            modeOfPayment,
        } = req.body;

        // Basic validations
        if (!customerId || !billingAddressId || !shippingAddressId || !subTotal || !orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
            return res.status(400).json({ message: 'Missing required order information.' });
        }

        // Generate a transaction ID for this order
        const transactionId = uuidv4();

        // coupon calculation

        let finalTotal = subTotal; // Modify if applying discount logic at this step

        if (modeOfPayment == "PREPAID" && couponCode == "PREPAID") {
            let discount = Math.floor((subTotal * 5) / 100);
            finalTotal = subTotal - discount;
        } else {
            if (couponCode) {
                const coupon = await prisma.coupon.findUnique({
                    where: { couponCode },
                });

                if (!coupon) {
                    return res.status(404).json({
                        message: 'Coupon not found',
                    });
                }

                if (!coupon.isActive) {
                    return res.status(400).json({
                        message: 'Coupon is not active',
                    });
                }

                if (coupon.usageLimit && coupon.usageCount > coupon.usageLimit) {
                    return res.status(400).json({
                        message: 'Coupon usage limit has been reached',
                    });
                }

                if (coupon.minOrderValue && subTotal < coupon.minOrderValue) {
                    return res.status(400).json({
                        message: `Order amount must be at least Rs. ${coupon.minOrderValue} to apply this coupon`,
                    });
                }

                if (coupon.couponCode === 'FIRSTORDER') {
                    // Check if user has any existing orders
                    const existingOrder = await prisma.newOrder.findFirst({
                        where: { customerId: customerId },
                    });
                    if (existingOrder) {
                        return res.status(400).json({
                            message: 'This coupon is valid for first purchase only',
                        });
                    }
                }

                let discount = 0;
                if (coupon.discountAmount) {
                    discount = coupon.discountAmount;
                } else if (coupon.discountInPercent) {
                    discount = Math.floor((subTotal * coupon.discountInPercent) / 100);
                } else if (coupon.discountPerUnit) {
                    discount = coupon.discountPerUnit * itemCount;
                }


                // ensure discount doesn't exceed orderAmount
                if (discount > subTotal) {
                    discount = subTotal;
                }

                finalTotal = subTotal - discount;
            }
        }



        // Wrap order creation in a transaction
        const newOrder = await prisma.$transaction(async (prisma) => {
            // Create the parent order record
            const order = await prisma.newOrder.create({
                data: {
                    transactionId,
                    customer: { connect: { id: customerId } },
                    subTotal: subTotal,
                    finalTotal: finalTotal,
                    billingAddress: { connect: { id: billingAddressId } },
                    shippingAddress: { connect: { id: shippingAddressId } },
                    couponApplied: couponCode ? { connect: { couponCode } } : undefined,
                    modeOfPayment
                },
            });

            // For each order item, verify product and product stock, update stock, and create an order item record
            for (const item of orderItems) {
                const { productId, productStockId, quantity } = item;

                // Check if product exists
                const product = await prisma.product.findUnique({
                    where: { id: productId },
                });
                if (!product) {
                    throw new Error(`Product with ID ${productId} not found.`);
                }

                // Check product stock
                const productStock = await prisma.productStock.findUnique({
                    where: { id: productStockId },
                });

                if (!productStock) {
                    throw new Error(`Product stock with ID ${productStockId} not found.`);
                }
                if (productStock.quantity < quantity) {
                    throw new Error(`Insufficient stock for product ID ${productId}. Available: ${productStock.quantity}`);
                }

                // Create an order item for this product
                await prisma.newOrderitem.create({
                    data: {
                        newOrder: { connect: { id: order.id } },
                        product: { connect: { id: productId } },
                        productStock: { connect: { id: productStockId } },
                        productQuantity: quantity,
                    },
                });

                // Update product stock by decrementing the quantity
                await prisma.productStock.update({
                    where: { id: productStockId },
                    data: { quantity: { decrement: quantity } },
                });

                // Optionally, update the cart if the ordered product exists in the customer's cart
                const cartItem = await prisma.myCart.findFirst({
                    where: {
                        customerId: customerId,
                        productId: productId,
                    },
                });
                if (cartItem) {
                    await prisma.myCart.update({
                        where: { id: cartItem.id },
                        data: { quantity: { decrement: quantity } },
                    });
                }
            }

            // Return the created order (including order items)
            return order;
        });

        // Fetch full order details (including order items and related data)
        const createdOrder = await prisma.newOrder.findUnique({
            where: { id: newOrder.id },
            include: {
                customer: true,
                billingAddress: true,
                shippingAddress: true,
                couponApplied: true,
                orderItems: {
                    include: {
                        product: true,
                        productStock: true,
                    },
                },
            },
        });

        return res.status(201).json({
            message: 'Order placed successfully.',
            order: createdOrder,
        });
    } catch (error) {
        console.error('Error in createNewOrder:', error);
        return res.status(500).json({ message: error.message || 'Internal Server Error' });
    }
};

// Api to get details of a buy order...........................................................................................
const getBuyOrder = async (req, res) => {
    try {
        const { orderId } = req.params;

        // Retrieve buy order details
        const productItem = await prisma.newOrder.findUnique({
            where: {
                id: orderId,
            },
            include: {
                shippingAddress: true,
                billingAddress: true,
                couponApplied: true,
                orderItems: {
                    include: {
                        product: true, // Include product details
                        productStock: true,
                    },
                },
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

// TODO
const updateOrderStatus = async (req, res) => {

}

// Api to update order payment status................................................................................................
const updateOrderPaymentStatus = async (req, res) => {
    try {
        const transactionId = req.params.id;

        // Update order payment status to "done"
        const Findorder = await prisma.newOrder.findMany({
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
            await prisma.newOrder.update({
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
    try {
        let { search, status, page, pageSize, orderBy, sortOrder } = req.query;
        page = Number(page) || 1;
        pageSize = Number(pageSize) || 10;
        const customerId = req.params.id;

        const orderDetails = await prisma.newOrder.findMany({
            where: {
                customerId: customerId,
                ...(status ? { orderStatus: status } : {}), // Apply status filter only if provided
                ...(search
                    ? {
                        orderItems: {
                            some: {
                                product: {
                                    productTitle: {
                                        contains: search,
                                        mode: "insensitive", // Case-insensitive search
                                    },
                                },
                            },
                        },
                    }
                    : {}),
            },
            include: {
                shippingAddress: true,
                billingAddress: true,
                couponApplied: true,
                orderItems: {
                    include: {
                        product: true, // Include product details
                        productStock: true,
                    },
                },
            },
            orderBy: orderBy
                ? { [orderBy]: sortOrder || "asc" } // Default sorting order
                : { orderOn: "desc" },
            skip: (page - 1) * pageSize,
            take: pageSize,
        });

        const totalOrders = await prisma.newOrder.count({
            where: {
                customerId: customerId,
                ...(search
                    ? {
                        orderItems: {
                            some: {
                                product: {
                                    productTitle: {
                                        contains: search,
                                        mode: "insensitive",
                                    },
                                },
                            },
                        },
                    }
                    : {}),
            },
        });

        if (orderDetails.length === 0) {
            return res.status(200).json({ orders: [] });
        }

        const totalPage = Math.ceil(totalOrders / pageSize);
        const lastPage = totalPage;

        if (page < 1 || page > totalPage) {
            return res.status(400).json({
                status: "error",
                message: "Invalid page number",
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
        console.error(error);
        res.status(500).json({ message: "Internal server error!" });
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

const customerOrderItemExchangeRequest = async (req, res) => {
    try {
        const { orderItemId, reason, description } = req.body;

        // Retrieve order
        const getOrderItem = await prisma.newOrderitem.findUnique({
            where: {
                id: orderItemId,
            },
        });

        // Check if order exists
        if (!getOrderItem) {
            return res.status(404).json({ message: 'Order Item not found!' });
        }

        // Check if order is already in return process
        if (getOrderItem.askedForExchange === true) {
            return res.status(404).json({ message: 'Order is in return process ' });
        }

        if (req.body.fileUrls) {
            let productImage = '';

            req.body.fileUrls.forEach((file) => {
                if (file.fieldname === 'productImage[]') {
                    // Matching the field name
                    productImage.push(file.location);
                }
            });

            // Update order with return details
            const order = await prisma.newOrderitem.update({
                where: {
                    id: orderItemId,
                },
                data: {
                    productExchangeReason: reason,
                    productExchangeDesc: description,
                    productExchangeAttachment: productImage,
                    askedForExchange: true,
                },
            });
            res.status(200).json(order);

        } else {
            res.status(400).json({ message: 'Please insert product image!' });
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Internal server error!' });
    }
}

module.exports = {
    createNewOrder,
    getBuyOrder,
    updateOrderPaymentStatus,
    customerAllOrders,
    customerOrderItemExchangeRequest,
    getShipRocketToken,
    generateInvoice,
};