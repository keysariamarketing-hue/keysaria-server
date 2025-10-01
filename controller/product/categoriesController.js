const prisma = require('../../config/db');

// Api to create new categories.....................................................................................
const createNewCategories = async (req, res) => {
  try {
    const { catName } = req.body;

    // Check if catName is provided
    if (!catName)
      return res
        .status(400)
        .json({ message: 'Please enter all fields details!' });

    // Check if file was uploaded
    if (!req.files) {
      return res.status(400).json({ message: 'Please upload an image file!' });
    }
    // Create new category
    const createCategories = await prisma.categories.create({
      data: {
        catName,
        image: req?.files[0].location,
      },
    });
    res.status(201).json(createCategories); // Respond with created category
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal Server Error!' });
  }
};

// Api to get all categories with pagination and search.....................................................................................
const getAllCategories = async (req, res) => {
  try {
    let { search, active, page, pageSize, catName, orderBy, order } = req.query;
    page = Number(page) || 1;
    pageSize = Number(pageSize) || 10;

    // Convert 'active' query param to boolean if provided
    if (active !== undefined) {
      active = active === 'true';
    }

    // Define the filter conditions
    const filterConditions = {
      AND: [
        catName ? { catName: catName } : {},
        search
          ? { OR: [{ catName: { contains: search, mode: 'insensitive' } }] }
          : {},
      ],
    };
    // Get the total number of categories matching the filter conditions
    const totalNumberOfCategory = await prisma.categories.count({
      where: filterConditions,
    });

    // Retrieve categories based on search and active status with pagination
    const getAllCategories = await prisma.categories.findMany({
      where: filterConditions,
      orderBy: orderBy ? { [orderBy]: order ? order : 'desc' } : {},
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        product: true,
      },
    });

    // If no categories are found, return an empty array
    if (getAllCategories.length === 0) {
      return res.status(200).json({ getAllCategories: [] });
    }

    // Calculate pagination details
    const totalPage = Math.ceil(totalNumberOfCategory / pageSize);
    const lastPage = totalPage;

    // Validate the page number
    if (page < 1 || page > totalPage) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid page number',
      });
    }

    // Send the response with categories and pagination details
    res.status(200).json({
      message: 'Get All Categories successfully!',
      getAllCategories,
      totalPage,
      totalNumberOfCategory,
      currentPage: page,
      pageSize,
      prev: page > 1 ? page - 1 : null,
      next: page < lastPage ? page + 1 : null,
    });
  } catch (error) {
    // Handle any errors that occur during the process
    res
      .status(500)
      .json({ message: 'Internal Server Error!', error: error.message });
  }
};

// Api to get a single category by ID.........................................................................................
const getCategoryById = async (req, res) => {
  const categoryId = req.params.id;

  try {
    // Retrieve category by ID
    const getCategory = await prisma.categories.findFirst({
      where: {
        id: categoryId,
      },
    });

    // Check if category is found
    if (!getCategory) {
      return res.status(404).json({ message: 'Something went wrong!' });
    }

    // Respond with the category
    res
      .status(200)
      .json({ message: 'Get Category successfully!', getCategory });
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error!' });
  }
};

// Api to update a category.....................................................................................
const updateCategorie = async (req, res) => {
  const categoryId = req.params.id;
  const { catName } = req.body;

  // Check if image is not provided
  console.log(req.body.fileUrls);
  console.log(req.files);

  if (req.body.fileUrls == 0) {
    try {
      // Update category name
      const updateCategory = await prisma.categories.update({
        where: {
          id: categoryId,
        },
        data: {
          catName: catName,
        },
      });

      // Check if category is updated
      if (!updateCategory) {
        return res.status(404).json({ message: 'Something went wrong!' });
      }

      // Respond with the updated category
      res
        .status(200)
        .json({ message: 'Category updated successfully!', updateCategory });
    } catch (error) {
      res.status(500).json({ message: 'Internal Server Error!' });
    }
  } else {
    // If image is provided
    const imageUrl = req.body.fileUrls[0];
    try {
      // Update category with image
      const updateCategory = await prisma.categories.update({
        where: {
          id: categoryId,
        },
        data: {
          catName: catName,
          image: imageUrl,
        },
      });

      // Check if category is updated
      if (!updateCategory) {
        return res.status(404).json({ message: 'Something went wrong!' });
      }

      // Respond with the updated category
      res
        .status(200)
        .json({ message: 'Category updated successfully!', updateCategory });
    } catch (error) {
      res.status(500).json({ message: 'Internal Server Error!' });
    }
  }
};

// Api to delete a category.............................................................................................
const deleteCategorie = async (req, res) => {
  const deleteId = req.params.id;

  try {
    // Find category by ID
    const getCategory = await prisma.categories.findFirst({
      where: {
        id: deleteId,
      },
    });

    // Check if category is found
    if (!getCategory) {
      return res.status(404).json({ message: 'Something went wrong!' });
    }

    // Update isActive status to delete/undelete the category
    const deleteCategory = await prisma.categories.update({
      where: {
        id: deleteId,
      },
      data: {
        isActive: !getCategory.isActive,
      },
    });

    // Respond with the deleted/undeleted category
    res
      .status(203)
      .json({ message: 'Deleted categories successfully!', deleteCategory });
  } catch (error) {
    res.status(500).json({ message: 'Internal Server Error!' });
  }
};

// Exporting functions
module.exports = {
  createNewCategories,
  getAllCategories,
  getCategoryById,
  updateCategorie,
  deleteCategorie,
};
