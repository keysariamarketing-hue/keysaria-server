const express = require("express");
const router = express.Router();
const ReviewRatingController = require("../../controller/reviewAndRatings/ReviewRatingController");
const verifyJwt = require("../../middlewares/verifiyJwt");

// Create a new rating
router.post(
  "/createReviewRating",
  verifyJwt,
  ReviewRatingController.createReviewRating
);

// Get all ratings for a product
router.get(
  "/getReviewRatingsByProduct/:productId",
  verifyJwt,
  ReviewRatingController.getReviewRatingsByProduct
);

// Update a rating
router.put(
  "/updateReviewRating/:ratingId",
  verifyJwt,
  ReviewRatingController.updateReviewRating
);

// Delete a rating
router.delete(
  "/deleteReviewRating/:ratingId",
  verifyJwt,
  ReviewRatingController.deleteReviewRating
);

module.exports = router;
