const multer = require('multer');

const storageL = multer.memoryStorage();
const uploadL = multer({ storage: storageL });

const getFile = (req, res, next) => {
  try {
    uploadL.any()(req, res, (err) => {
      if (err) {
        return res.status(400).send({ error: err });
      }

      next();
    });
  } catch (error) {
    console.log(error);
    res.status(500).send('Something went wrong during file upload');
  }
};

module.exports = getFile;
