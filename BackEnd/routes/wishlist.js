const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const authMiddleware = require('../middleware/authMiddleware');
const {
    getWishlist,
    updateWishlist} = require('../controllers/wishlistController');

const validateUserId = param('userId')
    .isMongoId()
    .withMessage('Invalid user ID format');

router.get('/', authMiddleware, getWishlist);

router.post(
  '/',
  authMiddleware,
  body('wishlist').isArray().withMessage('Wishlist must be an array'),
  updateWishlist
);

module.exports = router;
