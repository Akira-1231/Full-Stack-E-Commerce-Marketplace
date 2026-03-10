const express = require('express')
const mongoose = require('mongoose')
const router = express.Router()
const { GridFSBucket } = require('mongodb')

const conn = mongoose.connection
let gfs

conn.once('open', () => {
  gfs = new GridFSBucket(conn.db, {
    bucketName: 'photo'
  })
})

// GET /image/:filename
router.get('/:filename', async (req, res) => {
  try {
    const fileStream = gfs.openDownloadStreamByName(req.params.filename)
    fileStream.on('error', () => {
      res.status(404).json({ error: 'Image not found' })
    })
    res.set('Content-Type', 'image/jpeg') 
    fileStream.pipe(res)
  } catch (err) {
    res.status(500).json({ error: 'Internal error' })
  }
})

module.exports = router