const express = require('express');
const router = express.Router();
const collectionController = require('../../controller/admin/product/collectionController');
const productController = require('../../controller/admin/product/adminProductController');
const cartController = require('../../controller/customer/cartController');
const customerController = require('../../controller/admin/customer/customerController');
const publicProductController = require('../../controller/public/publicProductController');
const reviewController = require('../../controller/reviewAndRatings/ReviewRatingController');

router.get('/AllCategories', publicProductController.getAllCategories);

router.get('/getFeaturedProducts', publicProductController.getFeaturedProducts);

router.get(
  '/getProductByCategoryId/:categoriesId',
  productController.getAllProducts
);

router.get('/getProductById/:productId', productController.getProduct);

router.get('/getProduct', productController.getAllProductsList);

// router.get('/allcollections', publicProductController.getAllCategories);
router.get('/:id/products', collectionController.getProductsFromCollection);

router.post(
  '/addToCartMultipleProducts',
  cartController.addToCartMultipleProducts
);

router.get('/getCustomerId/:id', customerController.getCustomer);

router.patch('/updateCustomer/:id', customerController.updateCustomer);

router.get('/getReviews', reviewController.getAllReviews);

// best sellers
router.get('/getBestsellers', productController.getBestSellerProducts);
router.get('/getFestivewear', productController.getFestiveWearProducts);
router.get('/getDailywear', productController.getDailyWearProducts);
router.get('/getOccasionwear', productController.getOccasionWearProducts);

module.exports = router;
