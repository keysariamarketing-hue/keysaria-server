const prisma = require("../../config/db");

// Api to create a new rating................................................................
// No check if customer has ordered product or not
const createReviewRating = async (req, res) => {
  const { rating, comment, productId, customerId } = req.body;

  console.log(req.body);
  try {
    const ratings = await prisma.reviewAndRating.create({
      data: {
        rating: rating,
        comment,
        product: { connect: { id: productId } },
        customer: { connect: { id: customerId } },
      },
    });
    res.status(201).json(ratings);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Api to get ratings by a product id............................................................
const getAllReviews = async (req, res) => {
  try {
    const ratings = await prisma.reviewAndRating.findMany({
      include: {
        customer: {
          select: {
            fullName: true,
            profileImage: true,
          },
        },
      },
    });
    res.status(200).json(ratings);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Api to get ratings by a product id............................................................
const getReviewRatingsByProduct = async (req, res) => {
  const { productId } = req.params;
  try {
    const ratings = await prisma.reviewAndRating.findMany({
      where: { productId },
      include: { customer: true },
    });
    res.status(200).json(ratings);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Api to update a rating..........................................................................
const updateReviewRating = async (req, res) => {
  const { ratingId } = req.params;
  const { rating, comment } = req.body;
  try {
    const ratings = await prisma.reviewAndRating.update({
      where: { id: ratingId },
      data: { rating, comment },
    });
    res.status(200).json(ratings);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Api to delete a rating.................................................................................
const deleteReviewRating = async (req, res) => {
  const { ratingId } = req.params;
  try {
    await prisma.reviewAndRating.delete({
      where: { id: ratingId },
    });
    res.status(200).json({ message: "Rating deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports = {
  createReviewRating,
  getReviewRatingsByProduct,
  updateReviewRating,
  deleteReviewRating,
  getAllReviews
};
