const prisma = require('../../config/db.js');

const getFeaturedProducts = async (req, res) => {
  try {
    let {
      search,
      page,
      pageSize,
      orderBy,
      order,
      minPrice,
      maxPrice,
    } = req.query;

    console.log('query==', req.query);

    page = Number(page) || 1;
    pageSize = Number(pageSize) || 10;

    // Get the total number of featured products matching the filter conditions
    const totalProducts = await prisma.product.count({
      where: {
        AND: [
          { featuredProduct: true }, // Only fetch products marked as featured
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          minPrice !== undefined ? { afterDiscountPrice: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { afterDiscountPrice: { lte: Number(maxPrice) } } : {},
        ],
      },
    });

    if (totalProducts === 0) {
      return res.status(200).json({ message: 'No featured products found!' });
    }

    // Retrieve featured products based on filters and pagination
    const featuredProducts = await prisma.product.findMany({
      where: {
        AND: [
          { featuredProduct: true }, // Only fetch products marked as featured
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          minPrice !== undefined ? { afterDiscountPrice: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { afterDiscountPrice: { lte: Number(maxPrice) } } : {},
        ],
      },
      orderBy: orderBy ? { [orderBy]: order || 'desc' } : {}, // Sorting logic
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
    if (featuredProducts.length === 0) {
      return res.status(200).json({ featuredProducts: [] });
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
      message: 'Get Featured Products Successfully!',
      featuredProducts,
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
};

const getAllCategories = async (req, res) => {
  try {
    const categories = await prisma.categories.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        catName: true,
        image: true,
        isActive: true,
      },
    });
    res.status(200).json(categories);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

module.exports = {
  getFeaturedProducts,
  getAllCategories,
};
