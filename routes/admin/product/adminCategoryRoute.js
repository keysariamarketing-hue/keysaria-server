const express = require('express');
const router = express.Router();
const categoriesController = require('../../../controller/admin/product/adminCategoryController');
const upload = require('../../../middlewares/multerS3upload');

const verifyJwt = require('../../../middlewares/verifiyJwt');

// Route to create a new category, protected by JWT verification middleware, and handles file uploads
router.post(
  '/creation',
  verifyJwt,
  upload.uploadFiles,
  categoriesController.createNewCategories
);

// Route to get all categories (listing all categories)
router.get('/getAllCategories', categoriesController.getAllCategories);

// Route to get details of a specific category by its ID
router.get('/admin/categorie/:id', categoriesController.getCategories);

// Route to update a specific category by its ID, protected by JWT verification middleware, and handles file uploads
router.put(
  '/admin/categorie/update/:id',
  verifyJwt,
  upload.uploadFiles,
  categoriesController.updateCategorie
);

// Route to isActiveCategory
router.patch(
  '/admin/categorie/isActive/:id',
  //  verifyJwt,
  categoriesController.isActiveCategory
);

// Route to delete a specific category by its ID, protected by JWT verification middleware
router.delete(
  '/admin/categorie/delete/:id',
  verifyJwt,
  categoriesController.deleteCategorie
);
module.exports = router;
