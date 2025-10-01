const prisma = require("../../config/db");

/**
 * Create a new coupon
 */
const createCoupon = async (req, res) => {
    try {
        const {
            couponCode,
            couponTitle,
            discountAmount,
            discountInPercent,
            minOrderValue,
            usageLimit,
            isPrepaidOnly,
            minQuantity,
            discountPerUnit,
            rank
        } = req.body;

        // Input Validation
        if (!couponCode || !couponTitle) {
            return res.status(400).json({ message: 'Coupon code is required.' });
        }

        if (!discountAmount && !discountInPercent && !discountPerUnit) {
            return res.status(400).json({
                message: 'Provide at least one discount type: amount, percent, or per unit.',
            });
        }

        // Check if coupon code already exists
        const existingCoupon = await prisma.coupon.findUnique({
            where: { couponCode },
        });

        if (existingCoupon) {
            return res.status(400).json({ message: 'Coupon code already exists.' });
        }

        // Create Coupon
        const coupon = await prisma.coupon.create({
            data: {
                couponCode,
                couponTitle,
                discountAmount: discountAmount || null,
                discountInPercent: discountInPercent || null,
                minOrderValue: minOrderValue || null,
                usageLimit: usageLimit || null,
                isPrepaidOnly: isPrepaidOnly || false,
                minQuantity: minQuantity || null,
                discountPerUnit: discountPerUnit || null,
                rank: rank
            },
        });

        res.status(201).json({ message: 'Coupon created successfully.', coupon });
    } catch (error) {
        console.error('Error creating coupon:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

// controllers/couponController.js
const getAllCoupons = async (req, res) => {
    try {
        const coupons = await prisma.coupon.findMany({
            orderBy: {
                rank: 'asc',
            },
        });

        res.status(200).json({ coupons });
    } catch (error) {
        console.error('Error fetching coupons:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const getCouponByCode = async (req, res) => {
    try {
        const { code } = req.params;

        const coupon = await prisma.coupon.findUnique({
            where: { couponCode: code },
            include: {
                applicableUsers: true,
            },
        });

        if (!coupon) {
            return res.status(404).json({ message: 'Coupon not found.' });
        }

        res.status(200).json({ coupon });
    } catch (error) {
        console.error('Error fetching coupon:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

const validateCoupon = async (req, res) => {
    try {
        const { couponCode, userId, orderAmount, itemCount } = req.body;

        if (!couponCode || !userId || !orderAmount || itemCount === undefined) {
            return res.status(400).json({
                message: 'Missing couponCode, userId, orderAmount, or itemCount.',
            });
        }

        // 1. Fetch the coupon by couponCode
        const coupon = await prisma.coupon.findUnique({
            where: { couponCode },
        });

        if (!coupon) {
            return res.status(404).json({
                message: 'Coupon not found',
            });
        }

        // 2. Check if coupon is active
        if (!coupon.isActive) {
            return res.status(400).json({
                message: 'Coupon is not active',
            });
        }

        // 3. Enforce usageLimit if set
        if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
            return res.status(400).json({
                message: 'Coupon usage limit has been reached',
            });
        }

        // 4. Check for minOrderValue if any
        if (coupon.minOrderValue && orderAmount < coupon.minOrderValue) {
            return res.status(400).json({
                message: `Order amount must be at least Rs. ${coupon.minOrderValue} to apply this coupon`,
            });
        }

        // 5. If coupon is for first purchase (like "FIRSTORDER"), 
        if (coupon.couponCode === 'FIRSTORDER') {
            // Check if user has any existing orders
            const existingOrder = await prisma.newOrder.findFirst({
                where: { customerId: userId },
            });
            if (existingOrder) {
                console.log(existingOrder);
                return res.status(400).json({
                    message: 'This coupon is valid for first purchase only',
                });
            }
        }

        // // **Prepaid Coupon Logic**
        if (coupon.isPrepaidOnly) {
            return res.status(400).json({ message: 'This coupon is automaically applied on prepaid order!' });
        }


        // **Quantity-Based Coupon Logic**
        if (coupon.minQuantity && itemCount < coupon.minQuantity) {
            return res.status(400).json({
                message: `You must purchase at least ${coupon.minQuantity} items to use this coupon`,
            });
        }

        // 7. Calculate Discount

        let discount = 0;

        if (coupon.discountAmount) {
            discount = coupon.discountAmount;
        } else if (coupon.discountInPercent) {
            discount = Math.floor((orderAmount * coupon.discountInPercent) / 100);
        } else if (coupon.discountPerUnit) {
            discount = coupon.discountPerUnit * itemCount;
        }

        if (discount > orderAmount) {
            discount = orderAmount;
        }

        const finalTotal = orderAmount - discount;

        // Return a preview of the discount and final total
        return res.status(200).json({
            message: 'Coupon is valid',
            discount: discount,
            finalTotal: finalTotal,
            couponInfo: {
                couponCode: coupon.couponCode,
                couponTitle: coupon.couponTitle,
                discountAmount: coupon.discountAmount,
                discountInPercent: coupon.discountInPercent,
            },
        });
    } catch (error) {
        console.error('Error validating coupon:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = { createCoupon, getAllCoupons, getCouponByCode, validateCoupon };
