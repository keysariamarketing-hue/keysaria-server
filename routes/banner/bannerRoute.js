const express = require('express');
const upload = require('../../middlewares/multerS3upload');
const bannerController = require('../../controller/banner/bannerController');
const router = express.Router();

router.post('/createBanner', upload.uploadFiles, bannerController.createBanner);
router.get('/getActiveBanner', bannerController.getActiveBanner);
router.get('/getBanner', bannerController.getBanner);
router.delete('/deleteBanner/:bannerId', bannerController.deleteBanner);
router.put('/updateBanner/:bannerId', bannerController.updateBanner);

module.exports = router;
