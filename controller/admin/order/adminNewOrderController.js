const prisma = require("../../../config/db");

// Api to retrieve all orders with optional filters and pagination.............
const getAllNewOrders = async (req, res) => {
    try {
        let {
            orderStatus,
            paymentStatus,
            page,
            pageSize,
        } = req.query;

        console.log('query==', req.query);
        page = Number(page) || 1;
        pageSize = Number(pageSize) || 10;


        // Get the total number of orders matching the filter conditions
        const totalOrders = await prisma.newOrder.count({
            where: {
                AND: [
                    orderStatus !== '' ? { orderStatus: orderStatus } : {},
                    paymentStatus !== '' ? { paymentStatus: paymentStatus } : {},
                ],
            },
        });

        if (totalOrders === 0) {
            return res.status(200).json({ message: 'No orders found!' });
        }

        // Retrieve orders based on filters and pagination
        const getAllOrders = await prisma.newOrder.findMany({
            where: {
                AND: [
                    orderStatus !== '' ? { orderStatus: orderStatus } : {},
                    paymentStatus !== '' ? { paymentStatus: paymentStatus } : {},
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
                couponApplied: true,
                orderItems: {
                    include: {
                        product: true,
                        productStock: true,
                    },
                },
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
        const order = await prisma.newOrder.findUnique({
            where: { id: id },
            include: {
                billingAddress: true,
                shippingAddress: true,
                customer: true,
                couponApplied: true,
                orderItems: true,
            },
        });

        // Respond with the order
        res.status(200).send(order);
    } catch (error) {
        // Handle internal server error
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

// Api to update order status...............
const updateOrderStatus = async (req, res) => {
    const { orderId, status } = req.body;
    try {
        // Update order status
        const order = await prisma.newOrder.update({
            where: { id: orderId },
            data: {
                orderStatus: status,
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


// Exporting functions
module.exports = {
    getAllNewOrders,
    getOrderById,
    updateOrderStatus
};
