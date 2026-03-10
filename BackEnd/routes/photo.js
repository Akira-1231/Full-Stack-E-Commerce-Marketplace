const express = require('express');
const router = express.Router();
const multer = require('multer');
const photoController = require('../controllers/photoController');

const upload = multer({ storage: multer.memoryStorage() });

router.post(
  '/upload',
  upload.single('file'),
  photoController.uploadFile
);

router.get(
  '/:id',
  photoController.downloadFile
);

module.exports = router;