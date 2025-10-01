const express = require('express');
const router = express.Router();
const collectionController = require('../../../controller/admin/product/collectionController');
const upload = require('../../../middlewares/multerS3upload');

const verifyJwt = require('../../../middlewares/verifiyJwt');

// Route to get all collection (listing all collection)
router.get('/', collectionController.getAllCollections);

// Route to get details of a specific collection by its ID
router.get('/:id', collectionController.getCollectionById);

router.get('/category/:categoryid', collectionController.getCollectionByCategoryId);

// Route to create a new collection, protected by JWT verification middleware, and handles file uploads
router.post(
    '/create',
    verifyJwt,
    upload.uploadFiles,
    collectionController.createCollection
);

// Route to update a specific collection by its ID, protected by JWT verification middleware, and handles file uploads
router.put(
    '/update/:id',
    verifyJwt,
    upload.uploadFiles,
    collectionController.updateCollection
);

// Route to (de)activate collection
router.patch(
    '/activeToggle/:id',
    verifyJwt,
    collectionController.toggleCollectionActivation
);

// Route to delete a specific collection by its ID, protected by JWT verification middleware
router.delete(
    '/delete/:id',
    verifyJwt,
    collectionController.deleteCollection
);

module.exports = router;
