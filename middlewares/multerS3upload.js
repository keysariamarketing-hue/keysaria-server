const multer = require('multer');
const cloudinary = require('./cloudinaryConfig');
const fs = require('node:fs');
const path = require('node:path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadFileDir = process.env.UPLOAD_FILE_DIR;
    cb(null, uploadFileDir);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const allowedMimeTypes = ['image/jpeg', 'image/png', 'video/mp4', 'video/mkv']; // Allowed image and video types

const fileFilter = (req, file, cb) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(
      new Error('Only images and videos are allowed in the thumbnail[] field'),
      false
    );
  }
  cb(null, true);
};

const upload = multer({ storage: storage, fileFilter: fileFilter });

const uploadFiles = async (req, res, next) => {
  try {
    upload.fields([
      { name: 'mobilebanner', maxCount: 1 },
      { name: 'bannerImage', maxCount: 1 },
      { name: 'image', maxCount: 10 },
      { name: 'bannerImage[]', maxCount: 10 },
      { name: 'thumbnail[]', maxCount: 10 },
      { name: 'sizeChart', maxCount: 10 },
      { name: 'productImage[]', maxCount: 10 },
    ])(req, res, async (err) => {
      if (err) {
        return res.status(400).send({ error: err.message });
      }

      if (!req.files) {
        // If no files uploaded, continue to next middleware
        req.body.fileUrls = [];
        return next();
      }

      console.log("Uploaded Files: ", req.files);

      const filePaths = [];

      for (const field in req.files) {
        const files = req.files[field];

        // ✅ Use `for...of` instead of `forEach` to properly await Cloudinary uploads
        for (const file of files) {
          try {
            const result = await cloudinary.uploader.upload(file.path, {
              folder: req.body.cloudinaryFolder || "Home",
            });

            filePaths.push({
              fieldname: field,
              originalname: file.originalname,
              location: result.secure_url, // ✅ Cloudinary URL
            });

            // ✅ Delete the local file after upload
            fs.unlinkSync(file.path);
          } catch (uploadError) {
            console.error("Cloudinary upload error:", uploadError);
            return res.status(500).json({ error: "Error uploading to Cloudinary" });
          }
        }
      }


      console.log("FILE PATHS -");
      console.log(filePaths);


      req.body.fileUrls = filePaths;
      next();
    });
  } catch (error) {
    console.log(error);
    res.status(500).send('Something went wrong');
  }
};

const deleteFile = (filename) => {
  const uploadFileDir = process.env.UPLOAD_FILE_DIR;
  const filePath = path.resolve(uploadFileDir, filename);

  fs.unlink(filePath, (err) => {
    if (err) {
      return err;
    }
  });
};

module.exports = { uploadFiles, deleteFile };
