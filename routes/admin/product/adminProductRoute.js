const express = require('express');
const router = express.Router();
const productController = require('../../../controller/admin/product/adminProductController');
const upload = require('../../../middlewares/multerS3upload');
const verifyJwt = require('../../../middlewares/verifiyJwt');
const getFile = require('../../../middlewares/excelUpload');

// Route to create a new product, protected by JWT verification and using multer for file uploads
router.post(
  '/createNewProduct',
  // verifyJwt,
  upload.uploadFiles,
  productController.createNewProduct
);

router.post('/createBulkProducts', getFile, productController.uploadExcelData);

// Route to get a list of all products
// takes queries
router.get('/getAllProductsList', productController.getAllProductsList);

// takes queries
// Route to get all products by category name
router.get('/getAllProducts/:categoriesId', productController.getAllProducts);

// Route to get a specific product by its ID
router.get('/getProduct/:productId', productController.getProduct);

// Route to update a product by its ID, protected by JWT verification and using multer for file uploads
router.patch(
  '/updateProduct/:productId',
  verifyJwt,
  upload.uploadFiles,
  productController.updateProduct
);

// Route to delete a product by its ID, protected by JWT verification
router.delete('/deleteProduct/:id', verifyJwt, productController.deleteProduct);

// Route to deactivate a product by its ID
router.patch('/deactivateProduct/:id', productController.deactivateProduct);

// Route to toggle the banner status of a product by its ID, protected by JWT verification
router.get(
  '/bannerToggle/:productId',
  verifyJwt,
  productController.productBannerToggle
);

// Route to toggle the featured status of a product by its ID, protected by JWT verification
router.patch(
  '/featuredToggle/:productId',
  // verifyJwt,
  productController.productFeaturedToggle
);


// <---------------- STOCK -------------------->
// Route to update product stock, protected by JWT verification

// get all product stocks
router.get(
  '/getAllProductStocks',
  verifyJwt,
  productController.getAllProductStock
);

// get product stock by product
router.get(
  '/getProductStockByProduct/:id',
  verifyJwt,
  productController.getProductStockByproduct
);

// create new stock
router.post(
  '/createStock',
  verifyJwt,
  productController.createProductStock
);

// update product stock
router.post(
  '/updateProductStock',
  verifyJwt,
  productController.updateProductStock
);

// Route to get product stock by its ID
router.get('/getProductStockById/:id', productController.getProductStockById);

// Route to delete product stock by its ID, protected by JWT verification
router.delete(
  '/deleteProductStock/:id',
  verifyJwt,
  productController.deleteProductStockById
);

module.exports = router;
