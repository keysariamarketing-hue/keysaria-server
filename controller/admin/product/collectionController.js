const prisma = require('../../../config/db');
const xlsx = require('xlsx');

// Create a new collection
const createCollection = async (req, res) => {
    try {
        const { collectionName, categoriesId } = req.body;

        // Validate required fields
        if (!collectionName || !categoriesId) {
            return res.status(400).json({ message: 'Collection name and Category ID are required!' });
        }

        // Check if the associated category exists
        const category = await prisma.categories.findUnique({
            where: { id: categoriesId },
        });

        if (!category) {
            return res.status(404).json({ message: 'Associated category not found!' });
        }

        let image = ""
        if (req.body.fileUrls.length > 0) {
            image = req.body.fileUrls[0].location
        }

        // Create the collection
        const newCollection = await prisma.collection.create({
            data: {
                collectionName,
                image,
                categoriesId,
            },
        });

        res.status(201).json({
            message: 'Collection created successfully!',
            collection: newCollection,
        });
    } catch (error) {
        console.error('Error creating collection:', error);
        res.status(500).json({ message: 'Internal server error!', error: error.message });
    }
};


// Retrieve a single collection by ID
const getCollectionById = async (req, res) => {
    const { collectionId } = req.params;
    try {
        const collection = await prisma.collection.findUnique({
            where: { id: collectionId },
            include: {
                category: true, // Include related category
            },
        });

        if (!collection) {
            return res.status(404).json({ message: 'Collection not found!' });
        }

        res.status(200).json(collection);
    } catch (error) {
        console.error('Error retrieving collection:', error);
        res.status(500).json({ message: 'Internal server error!', error: error.message });
    }
};


const getCollectionByCategoryId = async (req, res) => {
    const { categoryid } = req.params;
    try {
        const collection = await prisma.collection.findMany({
            where: { categoriesId: categoryid },
        });

        res.status(200).json(collection);
    } catch (error) {
        console.error('Error retrieving collection:', error);
        res.status(500).json({ message: 'Internal server error!', error: error.message });
    }
};


// Retrieve all collections with optional filters and pagination
const getAllCollections = async (req, res) => {
    try {
        let {
            search,
            active,
            categoriesId,
            page,
            pageSize,
            orderBy,
            order,
        } = req.query;

        page = Number(page) || 1;
        pageSize = Number(pageSize) || 10;

        // Convert string query params to boolean if provided
        active = active === 'true' ? true : active === 'false' ? false : undefined;

        // Build the WHERE clause
        const whereClause = {
            AND: [
                search
                    ? {
                        OR: [
                            { collectionName: { contains: search, mode: 'insensitive' } },
                        ],
                    }
                    : {},
                active !== undefined ? { isActive: active } : {},
                categoriesId ? { categoriesId: categoriesId } : {},
            ],
        };

        // Get the total number of collections matching the filter conditions
        const totalCollections = await prisma.collection.count({
            where: whereClause,
        });

        if (totalCollections === 0) {
            return res.status(200).json({ message: 'No collections found!' });
        }

        // Retrieve collections based on filters and pagination
        const collections = await prisma.collection.findMany({
            where: whereClause,
            orderBy: orderBy ? { [orderBy]: order || 'desc' } : {},
            skip: (page - 1) * pageSize,
            take: pageSize,
            include: {
                category: true,
                product: {
                    select: {
                        productTitle: true,
                        id: true,
                    },
                },
            },
        });

        // Calculate pagination details
        const totalPage = Math.ceil(totalCollections / pageSize);
        const lastPage = totalPage;

        // Validate the page number
        if (page < 1 || page > totalPage) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid page number',
            });
        }

        // Send the response with collections and pagination details
        res.status(200).json({
            message: 'Get All Collections Successfully!',
            collections,
            totalPage,
            totalCollections,
            currentPage: page,
            pageSize,
            prev: page > 1 ? page - 1 : null,
            next: page < lastPage ? page + 1 : null,
        });
    } catch (error) {
        console.error('Error retrieving collections:', error);
        res.status(500).json({ message: 'Internal server error!', error: error.message });
    }
};

const getProductsFromCollection = async (req, res) => {
    const collectionID = req.params.id;
    try {
        let {
            search,
            active,
            minPrice,
            maxPrice,
            minRating,
            maxRating,
            minDiscount,
            maxDiscount,
            page,
            pageSize,
            orderBy,
            order,
        } = req.query;
        console.log('query==', req.query);
        page = Number(page) || 1;
        pageSize = Number(pageSize) || 10;

        // Convert string query params to boolean if provided
        active = active === 'true' ? true : active === 'false' ? false : undefined;

        // Get the total number of products matching the filter conditions
        const totalProducts = await prisma.product.count({
            where: {
                collectionId: collectionID,
                AND: [
                    search
                        ? {
                            OR: [
                                { productTitle: { contains: search, mode: 'insensitive' } },
                            ],
                        }
                        : {},
                    active !== undefined ? { isActive: active } : {},
                    minPrice !== undefined ? { afterDiscountPrice: { gte: Number(minPrice) } } : {},
                    maxPrice !== undefined ? { afterDiscountPrice: { lte: Number(maxPrice) } } : {},
                    minDiscount !== undefined
                        ? { discountPercent: { gte: Number(minDiscount) } }
                        : {},
                    maxDiscount !== undefined
                        ? { discountPercent: { lte: Number(maxDiscount) } }
                        : {},
                    minRating !== undefined
                        ? {
                            reviewAndRating: {
                                some: { rating: { gte: Number(minRating) } },
                            },
                        }
                        : {},
                    maxRating !== undefined
                        ? {
                            reviewAndRating: {
                                some: { rating: { lte: Number(maxRating) } },
                            },
                        }
                        : {},
                ],
            },
        });

        if (totalProducts === 0) {
            return res.status(200).json({ message: 'No products found!' });
        }
        // Retrieve products based on filters and pagination
        const getAllProducts = await prisma.product.findMany({
            where: {
                collectionId: collectionID,
                AND: [
                    search
                        ? {
                            OR: [
                                { productTitle: { contains: search, mode: 'insensitive' } },
                            ],
                        }
                        : {},
                    active !== undefined ? { isActive: active } : {},
                    minPrice !== undefined ? { afterDiscountPrice: { gte: Number(minPrice) } } : {},
                    maxPrice !== undefined ? { afterDiscountPrice: { lte: Number(maxPrice) } } : {},
                    minDiscount !== undefined
                        ? { discountPercent: { gte: Number(minDiscount) } }
                        : {},
                    maxDiscount !== undefined
                        ? { discountPercent: { lte: Number(maxDiscount) } }
                        : {},
                    minRating !== undefined
                        ? {
                            reviewAndRating: {
                                some: { rating: { gte: Number(minRating) } },
                            },
                        }
                        : {},
                    maxRating !== undefined
                        ? {
                            reviewAndRating: {
                                some: { rating: { lte: Number(maxRating) } },
                            },
                        }
                        : {},
                ],
            },
            orderBy: orderBy ? { [orderBy]: order || 'desc' } : {},
            skip: (page - 1) * pageSize,
            take: pageSize,
            select: {
                id: true,
                price: true,
                productTitle: true,
                thumbnail: true,
                afterDiscountPrice: true,
            },
        });

        // Calculate pagination details
        const totalPage = Math.ceil(totalProducts / pageSize);
        const lastPage = totalPage;

        // If no products are found, return an empty array
        if (getAllProducts.length === 0) {
            return res.status(200).json({ getAllProducts: [] });
        }

        // Validate the page number
        if (page < 1 || page > totalPage) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid page number',
            });
        }

        // Send the response with products and pagination details
        res.status(200).json({
            message: 'Get All Products Successfully!',
            getAllProducts,
            totalPage,
            totalProducts,
            currentPage: page,
            pageSize,
            prev: page > 1 ? page - 1 : null,
            next: page < lastPage ? page + 1 : null,
        });
    } catch (error) {
        // Handle internal server error
        console.error(error);
        res
            .status(500)
            .json({ message: 'Internal Server Error!', error: error.message });
    }
}


// Update a collection
const updateCollection = async (req, res) => {
    const { collectionId } = req.params;
    const { collectionName, categoriesId, isActive } = req.body;

    try {
        // Check if the collection exists
        const existingCollection = await prisma.collection.findUnique({
            where: { id: collectionId },
        });

        if (!existingCollection) {
            return res.status(404).json({ message: 'Collection not found!' });
        }

        // If categoriesId is being updated, verify the new category exists
        if (categoriesId) {
            const category = await prisma.categories.findUnique({
                where: { id: categoriesId },
            });
            if (!category) {
                return res.status(404).json({ message: 'Associated category not found!' });
            }
        }

        // Handle image upload if provided
        let image = '';
        if (req.body.fileUrls) { // Assuming image URL is provided; adjust based on your upload strategy
            if (file.fieldname === 'image') {
                // Matching the field name
                image = file.location;
            }
        }

        // Update the collection
        const updatedCollection = await prisma.collection.update({
            where: { id: collectionId },
            data: {
                collectionName: collectionName || existingCollection.collectionName,
                categoriesId: categoriesId || existingCollection.categoriesId,
                isActive: isActive !== undefined ? isActive : existingCollection.isActive,
                image,
            },
        });

        res.status(200).json({
            message: 'Collection updated successfully!',
            collection: updatedCollection,
        });
    } catch (error) {
        console.error('Error updating collection:', error);
        res.status(500).json({ message: 'Internal server error!', error: error.message });
    }
};

// Delete a collection
const deleteCollection = async (req, res) => {
    const { collectionId } = req.params;

    try {
        // Check if the collection exists
        const existingCollection = await prisma.collection.findUnique({
            where: { id: collectionId },
        });

        if (!existingCollection) {
            return res.status(404).json({ message: 'Collection not found!' });
        }

        // Optionally, check if there are products associated with this collection
        const associatedProducts = await prisma.product.findMany({
            where: { collectionId: collectionId },
        });

        if (associatedProducts.length > 0) {
            return res.status(400).json({
                message: 'Cannot delete collection with associated products. Please remove or reassign the products first.',
            });
        }

        // Delete the collection
        await prisma.collection.delete({
            where: { id: collectionId },
        });

        res.status(200).json({ message: 'Collection deleted successfully!' });
    } catch (error) {
        console.error('Error deleting collection:', error);
        res.status(500).json({ message: 'Internal server error!', error: error.message });
    }
};

// Deactivate or Activate a collection
const toggleCollectionActivation = async (req, res) => {
    const { collectionId } = req.params;

    try {
        // Find the collection
        const collection = await prisma.collection.findUnique({
            where: { id: collectionId },
        });

        if (!collection) {
            return res.status(404).json({ message: 'Collection not found!' });
        }

        // Toggle the isActive status
        const updatedCollection = await prisma.collection.update({
            where: { id: collectionId },
            data: {
                isActive: !collection.isActive,
            },
        });

        res.status(200).json({
            message: `Collection has been ${updatedCollection.isActive ? 'activated' : 'deactivated'} successfully!`,
            collection: updatedCollection,
        });
    } catch (error) {
        console.error('Error toggling collection activation:', error);
        res.status(500).json({ message: 'Internal server error!', error: error.message });
    }
};


module.exports = {
    createCollection,
    getCollectionById,
    getAllCollections,
    updateCollection,
    deleteCollection,
    toggleCollectionActivation,
    getCollectionByCategoryId,
    getProductsFromCollection
}