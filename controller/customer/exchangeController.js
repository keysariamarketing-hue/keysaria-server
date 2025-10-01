const prisma = require("../../config/db");

const getAllExchangedProducts = async (req, res) => {
    try {
        const exchangedItems = await prisma.newOrderitem.findMany({
            where: { askedForExchange: true },
            include: {
                product: true,
                newOrder: {
                    include: { customer: true },
                },
            },
        });

        res.status(200).json(exchangedItems);
    } catch (error) {
        console.error("Error fetching exchanged products:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

const updateExchangeStatus = async (req, res) => {
    try {
        const { orderItemId, status } = req.body; // status = "APPROVED" | "REJECTED"

        if (!["APPROVED", "REJECTED"].includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const updatedItem = await prisma.newOrderitem.update({
            where: { id: orderItemId },
            data: {
                isProductExchanged: status === "APPROVED",
                askedForExchange: status === "APPROVED",
            },
        });

        res.status(200).json({
            message: `Exchange request ${status.toLowerCase()}`,
            updatedItem,
        });

    } catch (error) {
        console.error("Error updating exchange status:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

const requestExchange = async (req, res) => {
    try {
        const { orderItemId, reason, description } = req.body;

        console.log(req.body);

        // ✅ Fetch Order Item
        const orderItem = await prisma.newOrderitem.findUnique({
            where: { id: orderItemId },
            include: { newOrder: true },
        });

        if (!orderItem) {
            return res.status(404).json({ message: "Order item not found" });
        }

        // ✅ Ensure Order is Delivered
        if (orderItem.newOrder?.orderStatus !== "DELIVERED") {
            return res.status(400).json({ message: "Exchange allowed only for delivered orders" });
        }

        // ✅ Prevent Duplicate Exchanges
        if (orderItem.askedForExchange) {
            return res.status(400).json({ message: "Exchange already requested for this item" });
        }

        let productImage = [];

        req.body.fileUrls.forEach((file) => {
            if (file.fieldname === 'productImage[]') {
                // Matching the field name
                productImage.push(file.location);
            }
        });


        // ✅ Update Order Item for Exchange
        const updatedOrderItem = await prisma.newOrderitem.update({
            where: { id: orderItemId },
            data: {
                askedForExchange: true,
                productExchangeReason: reason,
                productExchangeDesc: description,
                productExchangeAttachment: productImage,
            },
        });

        res.status(200).json({
            message: "Exchange request submitted successfully",
            orderItem: updatedOrderItem,
        });

    } catch (error) {
        console.error("Error processing exchange request:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};


module.exports = {
    getAllExchangedProducts,
    updateExchangeStatus,
    requestExchange,
};  