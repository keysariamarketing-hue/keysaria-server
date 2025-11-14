const prisma = require('../../../config/db');
const xlsx = require('xlsx');

// Api to create a new product.....................................................................................................
const createNewProduct = async (req, res) => {
  console.log('req.body==', req.body);
  try {
    const {
      productTitle,
      description,
      price,
      discountPrice,
      afterDiscountPrice,
      styleCode,
      size,
      type,
      theme,
      comment,
      sku,
      washcare,
      top,
      bottom,
      dupatta,
      categoriesId,
      collectionId,
      productStockList,
      isBestSeller
    } = req.body;

    if (!productTitle || !description || !price) {
      return res.status(400).json({ message: 'All Fields are mandatory!' });
    }
    // Parse productStockList
    let parsedProductStockList = [];
    parsedProductStockList = JSON.parse(productStockList);

    if (!parsedProductStockList) {
      return res.status(400).json({ message: 'Initial Product Stock is required!' });
    }

    const existingProduct = await prisma.product.findUnique({
      where: { productTitle },
    });

    if (existingProduct) {
      return res
        .status(400)
        .json({ message: 'Product with this title already exists!' });
    }

    if (req.body.fileUrls) {
      let thumbnailList = '';
      let bannerImage = '';
      let sizeChart = '';
      let productImage = [];

      req.body.fileUrls.forEach((file) => {
        if (file.fieldname === 'thumbnail[]') {
          // Matching the field name
          thumbnailList = file.location;
        } else if (file.fieldname === 'bannerImage[]') {
          // Matching the field name
          bannerImage = file.location;
        } else if (file.fieldname === 'productImage[]') {
          // Matching the field name
          productImage.push(file.location);
        } else if (file.fieldname === 'sizeChart') {
          sizeChart = file.location;
        }
      });

      // const discountPrice = (price * discountPercent) / 100;
      // const priceAfterDiscount = price - discountPrice;

      const createProduct = await prisma.product.create({
        data: {
          productTitle,
          description,
          discountPrice: parseInt(discountPrice),
          price: parseInt(price),
          afterDiscountPrice: parseInt(afterDiscountPrice),
          styleCode,
          size,
          type,
          theme,
          comment,
          sku,
          washcare,
          top,
          bottom,
          dupatta,
          isBestSeller,
          bannerImage: bannerImage,
          sizeChart: sizeChart,
          productImage: productImage,
          thumbnail: productImage.length > 0 ? productImage[0] : "",
          categoriesId: categoriesId,
          collectionId: collectionId,
        },
      });

      if (parsedProductStockList && Array.isArray(parsedProductStockList)) {
        await Promise.all(
          parsedProductStockList.map((item) =>
            prisma.productStock.create({
              data: {
                color: item.color,
                size: item.size,
                quantity: parseInt(item.quantity),
                productId: createProduct.id,
              },
            })
          )
        );
        res.status(201).json(createProduct);
      } else {
        return res
          .status(400)
          .json({ message: 'Product stock list is required!' });
      }
    } else {
      res.status(400).json({ message: 'Please insert product image!' });
    }
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: 'Internal server error!', error: err.message });
  }
};

//create bulk product using excel sheet............
// const uploadExcelData = async (req, res) => {
//   console.log('file==');
//   try {
//     const file = req.files;

//     if (!file) {
//       return res.status(400).json({ message: 'File is required' });
//     } else {
//       const workbook = xlsx.read(file[0].buffer, { type: 'buffer' });
//       const sheetName = workbook.SheetNames[0];
//       const jsonData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
//       let createProduct;
//       const promises = jsonData.map(async (data) => {
//         const {
//           productTitle,
//           description,
//           price,
//           styleCode,
//           discountPercent,
//           categoriesId,
//           sku,
//           fabric,
//           wash,
//           fit,
//           ProductStock,
//           type,
//           bannerImage,
//           thumbnail,
//           productimage,
//         } = data;
//         if (!productTitle || !description || !price) {
//           return res.status(400).json({ message: 'All Fields are mandatory!' });
//         }

//         const existingProduct = await prisma.product.findUnique({
//           where: { productTitle },
//         });

//         if (existingProduct) {
//           return res
//             .status(400)
//             .json({ message: 'Product with this title already exists!' });
//         }

//         const images = [];

//         if (productimage && productimage.length > 0) {
//           productimage.split(',').forEach((item) => {
//             images.push(item);
//           });
//         }

//         createProduct = await prisma.product.create({
//           data: {
//             productTitle: productTitle,
//             description: description,
//             styleCode: styleCode,
//             price: parseInt(price),
//             discountPercent: discountPercent
//               ? parseFloat(discountPercent)
//               : null,
//             sku: sku,
//             fabric: fabric,
//             wash: wash,
//             fit: fit,
//             categoriesId: categoriesId,
//             type: type,
//             bannerImage: bannerImage,
//             thumbnail: thumbnail,
//             productimage: images,
//             discountPrice: discountPercent
//               ? (price * discountPercent) / 100
//               : null,
//             afterDiscountPrice: discountPercent
//               ? price - (price * discountPercent) / 100
//               : null,
//           },
//         });

//         console.log('ProductStock==', JSON.stringify(ProductStock));

//         if (ProductStock && Array.isArray(ProductStock)) {
//           await Promise.all(
//             ProductStock.map((item) => {
//               console.log('item==', item);
//               return prisma.productStock.create({
//                 data: {
//                   color: item.color,
//                   size: item.size,
//                   quantity: parseInt(item.quantity),
//                   productId: createProduct.id,
//                 },
//               });
//             })
//           );
//         }
//       });
//       res.status(201).json(createProduct);
//       await Promise.all(promises);
//     }
//   } catch (error) {
//     console.log(error);
//     res.status(500).json('Something went wrong');
//   }
// };

const uploadExcelData = async (req, res) => {
  try {
    const file = req.files;

    // console.log('file==', JSON.parse(JSON.stringify(file)));
    console.log('file==', req.body);

    if (!file) {
      return res.status(400).json({ message: 'File is required' });
    }

    const workbook = xlsx.read(file[0].buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const jsonData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    const errors = [];
    const results = [];

    // Process each product
    for (const data of jsonData) {
      let {
        productTitle,
        description,
        price,
        styleCode,
        discountPercent,
        categoriesId,
        sku,
        fabric,
        wash,
        fit,
        ProductStock,
        type,
        bannerImage,
        thumbnail,
        productimage,
      } = data;

      // Validate required fields
      if (!productTitle || !description || !price) {
        errors.push({
          productTitle,
          message: 'All fields are mandatory!',
        });
        continue;
      }

      // Check if product already exists
      const existingProduct = await prisma.product.findUnique({
        where: { productTitle },
      });

      if (existingProduct) {
        errors.push({
          productTitle,
          message: 'Product with this title already exists!',
        });
        continue;
      }

      // Prepare images
      const images = productimage ? productimage.split(',') : [];
      sku = sku.toString();

      // Create product
      try {
        const createProduct = await prisma.product.create({
          data: {
            productTitle,
            description,
            styleCode,
            price: parseInt(price),
            discountPercent: discountPercent
              ? parseFloat(discountPercent)
              : null,
            sku,
            fabric,
            wash,
            fit,
            categoriesId,
            type,
            bannerImage,
            thumbnail,
            productimage: images,
            discountPrice: discountPercent
              ? (price * discountPercent) / 100
              : null,
            afterDiscountPrice: discountPercent
              ? price - (price * discountPercent) / 100
              : null,
          },
        });
        // const productStockList = JSON.parse(ProductStock);

        // Create product stock
        // if (productStockList && Array.isArray(productStockList)) {
        //   await Promise.all(
        //     productStockList.map((item) =>
        //       prisma.productStock.create({
        //         data: {
        //           color: item.color,
        //           size: item.size,
        //           quantity: parseInt(item.quantity),
        //           productId: createProduct.id,
        //         },
        //       })
        //     )
        //   );

        //   createProduct.ProductStock = ProductStock;
        // }
        results.push(createProduct);
      } catch (err) {
        console.error(err);
        errors.push({
          productTitle,
          message: `Failed to create product: ${err.message}`,
        });
      }
    }

    // Send a single response after processing all data
    res.status(201).json({
      success: true,
      createdProducts: results,
      errors,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: 'Something went wrong', error: error.message });
  }
};

// Api to retrieve all products in a specific category............................................................................
const getAllProducts = async (req, res) => {
  const { categoriesId } = req.params;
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
      type,
    } = req.query;
    console.log('query==', req.query);
    page = Number(page) || 1;
    pageSize = Number(pageSize) || 10;

    // Convert string query params to boolean if provided
    active = active === 'true' ? true : active === 'false' ? false : undefined;

    // Get the total number of products matching the filter conditions
    const totalProducts = await prisma.product.count({
      where: {
        categoriesId: categoriesId,
        AND: [
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          type !== undefined ? { type: type } : {},
          active !== undefined ? { isActive: active } : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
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
        categoriesId: categoriesId,
        AND: [
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          type !== undefined ? { type: type } : {},
          active !== undefined ? { isActive: active } : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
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
};

// Api to retrieve all products with optional filters and pagination.............................................................
const getAllProductsList = async (req, res) => {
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
      categories,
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

    // Convert categories to an array if it is a string
    if (categories && typeof categories === 'string') {
      categories = [categories];
    }

    // Get the total number of products matching the filter conditions
    const totalProducts = await prisma.product.count({
      where: {
        AND: [
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          active !== undefined ? { isActive: active } : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
          minDiscount !== undefined
            ? { discountPercent: { gte: Number(minDiscount) } }
            : {},
          maxDiscount !== undefined
            ? { discountPercent: { lte: Number(maxDiscount) } }
            : {},
          categories ? { categories: { id: { in: categories } } } : {},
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
        AND: [
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          active !== undefined ? { isActive: active } : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
          minDiscount !== undefined
            ? { discountPercent: { gte: Number(minDiscount) } }
            : {},
          maxDiscount !== undefined
            ? { discountPercent: { lte: Number(maxDiscount) } }
            : {},
          categories ? { categories: { id: { in: categories } } } : {},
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
      include: {
        categories: true,
        ProductStock: true,
        reviewAndRating: true,
        Tag: true,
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
};

// Api to retrieve product by ID..............................................................................................
const getProduct = async (req, res) => {
  const { productId } = req.params;
  try {
    // Retrieve product by ID
    const getProduct = await prisma.product.findFirst({
      where: {
        id: productId,
      },
      include: {
        categories: true,
        collection: true,
        ProductStock: true,
        Wishlist: true,
        reviewAndRating: true,
      },
    });
    // If product not found, return 404 status code
    if (!getProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).send(getProduct);
  } catch (error) {
    // Handle internal server error
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error!' });
  }
};

// Api to update product details...............................................................................................
const updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const {
      productTitle,
      description,
      price,
      styleCode,
      discountPercent,
      afterDiscountPrice,
      categoriesId,
      sku,
      fabric,
      wash,
      fit,
      productStockList,
      type,
    } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required!' });
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return res.status(404).json({ message: 'Product not found!' });
    }

    let thumbnailList = existingProduct.thumbnail || '';
    let bannerImage = existingProduct.bannerImage || '';
    let sizeChart = existingProduct.sizeChart || '';
    let productImage = [];

    console.log('req.files==', req.body.fileUrls);
    if (req.body.fileUrls) {
      req.body.fileUrls.forEach((file) => {
        if (file.fieldname === 'thumbnail[]') {
          thumbnailList = file.location;
        } else if (file.fieldname === 'bannerImage[]') {
          bannerImage = file.location;
        } else if (file.fieldname === 'productImage[]') {
          productImage.push(file.location);
        } else if (file.fieldname === 'sizeChart') {
          sizeChart = file.location;
        }
      });
    }



    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: {
        productTitle,
        description,
        styleCode,
        price: parseInt(price),
        afterDiscountPrice: parseInt(afterDiscountPrice),
        discountPercent: parseInt(discountPercent),
        sku,
        fabric,
        wash,
        fit,
        sizeChart,
        thumbnail: thumbnailList,
        bannerImage,
        categoriesId,
        productimage: productImage,
        type,
      },
    });

    if (productStockList && Array.isArray(productStockList)) {
      await prisma.productStock.deleteMany({
        where: { productId: updatedProduct.id },
      });

      await Promise.all(
        productStockList.map((item) =>
          prisma.productStock.create({
            data: {
              color: item.color,
              size: item.size,
              quantity: parseInt(item.quantity),
              productId: updatedProduct.id,
            },
          })
        )
      );
    }
    res.status(200).json(updatedProduct);
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: 'Internal server error!', error: err.message });
  }
};

// Api to delete a product....................................................................................................
const deleteProduct = async (req, res) => {
  const id = req.params.id;
  try {
    // Delete product from database
    await prisma.product.delete({
      where: {
        id: id,
      },
    });
    // Respond with success message
    res.status(200).json({ message: 'Product deleted successfully!' });
  } catch (error) {
    // Handle internal server error
    console.log(error);
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api to deactivate a product...............................................................................................
const deactivateProduct = async (req, res) => {
  const ID = req.params.id;
  try {
    // Find product by ID
    const findProduct = await prisma.product.findFirst({
      where: {
        id: ID,
      },
    });
    // Update product status to inactive
    await prisma.product.update({
      where: {
        id: findProduct.id,
      },
      data: {
        isActive: !findProduct.isActive,
      },
    });
    // Retrieve updated product details
    const deactivatedProduct = await prisma.product.findFirst({
      where: {
        id: findProduct.id,
      },
    });
    // Respond with success message
    return res.status(200).json({
      deactivatedProduct,
      message: 'Product deactivated successfully',
    });
  } catch (error) {
    // Handle internal server error
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api to toggle product banner status.........................................................................................
const productBannerToggle = async (req, res) => {
  const { productId } = req.params;
  try {
    // Find product by ID
    const findProduct = await prisma.product.findFirst({
      where: {
        id: productId,
      },
    });

    // Update product banner status
    const product = await prisma.product.update({
      where: {
        id: productId,
      },
      data: {
        isbannerImage: !findProduct.isbannerImage,
      },
    });

    // Respond with updated product
    res.status(200).send(product);
  } catch (error) {
    // Handle internal server error
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api to toggle product featured status........................................................................................
const productFeaturedToggle = async (req, res) => {
  const { productId } = req.params;
  try {
    // Find product by ID
    const findProduct = await prisma.product.findFirst({
      where: {
        id: productId,
      },
    });

    // Update product featured status
    const product = await prisma.product.update({
      where: {
        id: productId,
      },
      data: {
        featuredProduct: !findProduct.featuredProduct,
      },
    });

    // Respond with updated product
    res.status(200).send(product);
  } catch (error) {
    // Handle internal server error
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// API to retrieve all best seller products with optional filters and pagination
const getBestSellerProducts = async (req, res) => {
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

    // Get the total number of best-seller products matching the filter conditions
    const totalProducts = await prisma.product.count({
      where: {
        AND: [
          { isBestSeller: true }, // Only fetch products marked as best-sellers
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
        ],
      },
    });

    if (totalProducts === 0) {
      return res.status(200).json({ message: 'No best seller products found!' });
    }

    // Retrieve best-seller products based on filters and pagination
    const bestSellerProducts = await prisma.product.findMany({
      where: {
        AND: [
          { isBestSeller: true }, // Only fetch products marked as best-sellers
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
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
    if (bestSellerProducts.length === 0) {
      return res.status(200).json({ bestSellerProducts: [] });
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
      message: 'Get Best Seller Products Successfully!',
      bestSellerProducts,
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

// Get Festive Wear Products
const getFestiveWearProducts = async (req, res) => {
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

    // Get the total number of best-seller products matching the filter conditions
    const totalProducts = await prisma.product.count({
      where: {
        AND: [
          { isFestiveWear: true }, // Only fetch products marked as best-sellers
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
        ],
      },
    });

    if (totalProducts === 0) {
      return res.status(200).json({ message: 'No best seller products found!' });
    }

    // Retrieve best-seller products based on filters and pagination
    const bestSellerProducts = await prisma.product.findMany({
      where: {
        AND: [
          { isFestiveWear: true }, // Only fetch products marked as best-sellers
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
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
    if (bestSellerProducts.length === 0) {
      return res.status(200).json({ bestSellerProducts: [] });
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
      message: 'Get Best Seller Products Successfully!',
      bestSellerProducts,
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

// Get Daily Wear Products
const getDailyWearProducts = async (req, res) => {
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

    // Get the total number of best-seller products matching the filter conditions
    const totalProducts = await prisma.product.count({
      where: {
        AND: [
          { isDailyWear: true }, // Only fetch products marked as best-sellers
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
        ],
      },
    });

    if (totalProducts === 0) {
      return res.status(200).json({ message: 'No best seller products found!' });
    }

    // Retrieve best-seller products based on filters and pagination
    const bestSellerProducts = await prisma.product.findMany({
      where: {
        AND: [
          { isDailyWear: true }, // Only fetch products marked as best-sellers
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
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
    if (bestSellerProducts.length === 0) {
      return res.status(200).json({ bestSellerProducts: [] });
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
      message: 'Get Best Seller Products Successfully!',
      bestSellerProducts,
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

// Get Occasion Wear Products
const getOccasionWearProducts = async (req, res) => {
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

    // Get the total number of best-seller products matching the filter conditions
    const totalProducts = await prisma.product.count({
      where: {
        AND: [
          { isOccasionWear: true }, // Only fetch products marked as best-sellers
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
        ],
      },
    });

    if (totalProducts === 0) {
      return res.status(200).json({ message: 'No best seller products found!' });
    }

    // Retrieve best-seller products based on filters and pagination
    const bestSellerProducts = await prisma.product.findMany({
      where: {
        AND: [
          { isOccasionWear: true }, // Only fetch products marked as best-sellers
          search
            ? {
              OR: [
                { productTitle: { contains: search, mode: 'insensitive' } },
              ],
            }
            : {},
          minPrice !== undefined ? { price: { gte: Number(minPrice) } } : {},
          maxPrice !== undefined ? { price: { lte: Number(maxPrice) } } : {},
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
    if (bestSellerProducts.length === 0) {
      return res.status(200).json({ bestSellerProducts: [] });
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
      message: 'Get Best Seller Products Successfully!',
      bestSellerProducts,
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


// <------------------------ PRODUCT STOCK ----------------------------------->

// Api to get all product stock..............................................................................................
const getAllProductStock = async (req, res) => {
  try {
    // Retrieve product stock entry by ID
    const productStock = await prisma.productStock.findMany();
    // Respond with product stock entry
    res.status(200).json(productStock);
  } catch (error) {
    // Handle internal server error
    res.status(500).json({ message: 'Internal server error!' });
  }
};

const getProductStockByproduct = async (req, res) => {
  const { id } = req.params;
  try {
    // Retrieve product stock entry by ID
    const productStock = await prisma.productStock.findMany({
      where: {
        productId: id,
      },
    });
    // Respond with product stock entry
    res.status(200).json(productStock);
  } catch (error) {
    // Handle internal server error
    res.status(500).json({ message: 'Internal server error!' });
  }
};


// Api to create a new product stock entry......................................................................................
const createProductStock = async (req, res) => {
  const { size, quantity, color, productId } = req.body;
  try {
    // Create new product stock entry in the database
    const newProductStock = await prisma.productStock.create({
      data: {
        size,
        color,
        quantity,
        productId,
      },
    });
    // Respond with created product stock entry
    res.status(200).json(newProductStock);
  } catch (error) {
    // Handle internal server error
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api to update product stock entry...............................................................................................
const updateProductStock = async (req, res) => {
  const { id, size, quantity, productId } = req.body;
  try {
    // Update product stock entry in the database
    const updateProductStock = await prisma.productStock.update({
      where: {
        id: id,
      },
      data: {
        size,
        quantity: parseInt(quantity),
        productId,
      },
    });
    // Respond with updated product stock entry
    res.status(200).json(updateProductStock);
  } catch (error) {
    // Handle internal server error
    console.log(error);
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Api to get product stock by ID..............................................................................................
const getProductStockById = async (req, res) => {
  const { id } = req.params;
  try {
    // Retrieve product stock entry by ID
    const productStock = await prisma.productStock.findUnique({
      where: {
        id: id,
      },
    });
    // Respond with product stock entry
    res.status(200).json(productStock);
  } catch (error) {
    // Handle internal server error
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Function to delete product stock entry by ID
const deleteProductStockById = async (req, res) => {
  const { id } = req.params;
  try {
    // Delete product stock entry from the database
    const productStock = await prisma.productStock.delete({
      where: {
        id: id,
      },
    });
    // Respond with deleted product stock entry
    res.status(200).json(productStock);
  } catch (error) {
    // Handle internal server error
    res.status(500).json({ message: 'Internal server error!' });
  }
};

// Exporting functions.........................................................................................................
module.exports = {
  deactivateProduct,
  deleteProduct,
  createNewProduct,
  getProduct,
  getAllProducts,
  updateProduct,
  getAllProductsList,
  productBannerToggle,
  productFeaturedToggle,
  createProductStock,
  updateProductStock,
  getProductStockById,
  deleteProductStockById,
  uploadExcelData,
  getAllProductStock,
  getProductStockByproduct,
  getBestSellerProducts,
  getFestiveWearProducts,
  getOccasionWearProducts,
  getDailyWearProducts
};
