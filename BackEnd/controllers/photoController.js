const axios = require('axios');
const mongoose = require('mongoose');
const { GridFSBucket } = require('mongodb');
const { Readable } = require('stream');

const uploadFile = async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  try {
    const db = mongoose.connection.db;
    const bucket = new GridFSBucket(db, { bucketName: 'photo' });

    const readablePhotoStream = new Readable();
    readablePhotoStream.push(file.buffer);
    readablePhotoStream.push(null);

    const uploadStream = bucket.openUploadStream(file.originalname, {
      metadata: { originalName: file.originalname },
      contentType: file.mimetype
    });

    readablePhotoStream.pipe(uploadStream)
      .on('error', err => {
        console.error('Upload error', err);
        res.status(500).json({ message: 'Upload failed' });
      })
      .on('finish', () => {
        const id = uploadStream.id.toString();
        res.json({
          fileId: id,
        //   downloadUrl: `${req.protocol}://${req.get('host')}/api/file/${id}`
        });
      });
  } catch (err) {
    console.error('Unexpected error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const downloadFile = async (req, res) => {
  try {
    const id = req.params.id;
    const _id = new mongoose.Types.ObjectId(id);
    const db = mongoose.connection.db;
    const bucket = new GridFSBucket(db, { bucketName: 'photo' });

    const files = await bucket.find({ _id }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).send('File not found');
    }

    const fileInfo = files[0];
    res.set('Content-Type', fileInfo.contentType || 'application/octet-stream');
    bucket.openDownloadStream(_id).pipe(res);
  } catch (err) {
    console.error('Download error', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
    uploadFile,
    downloadFile
};
