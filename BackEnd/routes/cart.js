const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const authMiddleware = require('../middleware/authMiddleware');
const {
    getCart,
    updateCart} = require('../controllers/cartController');

const validateUserId = param('userId')
    .isMongoId()
    .withMessage('Invalid user ID format');

router.get('/', authMiddleware, getCart);

router.post(
  '/',
  authMiddleware,
  body('cart').isArray().withMessage('Cart must be an array'),
  updateCart
);

module.exports = router;
