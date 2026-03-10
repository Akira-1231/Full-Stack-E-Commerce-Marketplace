var express = require('express');
var router = express.Router();
const {body, param} = require('express-validator');
const authMiddleware = require('../middleware/authMiddleware');
const {
    getAllOrders,
    getSpecificOrder,
    createOrder,
    updateOrderPaid,
    updateOrderStatus,
    deleteOrder
} = require('../controllers/orderController');

const validateUserId = [
    param('userId')
    .notEmpty().withMessage('User ID is required')
    .bail()
    .isMongoId().withMessage('Invalid user ID')
];

const validatefields = [
    body('shippingAddress')
    .notEmpty().withMessage('Shipping address is required')
];

const validateOrderId = [
    param('orderId')
    .notEmpty().withMessage('Order ID is required')
    .bail()
    .isMongoId().withMessage('Invalid order ID')
];

router.get('/:userId', authMiddleware, getAllOrders);
router.get('/:orderId', authMiddleware, validateOrderId, getSpecificOrder);
router.post('/', authMiddleware, validatefields, createOrder);
router.patch('/:orderId/paid', authMiddleware, validateOrderId, updateOrderPaid);
router.patch('/:orderId/status', authMiddleware, validateOrderId, updateOrderStatus);
router.delete('/:orderId', authMiddleware, validateOrderId, deleteOrder);
module.exports = router;