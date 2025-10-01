const express = require('express');
const router = express.Router();
const tagControllers = require('./../../../controller/admin/tag/tagController');

// router for creating tag
router.post('/createTag', tagControllers.createTag);

// router for getting all tags
router.get('/getAllTags', tagControllers.getAllTags);

// router for getting tag by id
router.get('/getTagById/:id', tagControllers.getTag);

// router for updating tag
router.patch('/updateTag/:id', tagControllers.updateTag);

// router for deleting tag
router.delete('/deleteTag/:id', tagControllers.deleteTag);

module.exports = router;
