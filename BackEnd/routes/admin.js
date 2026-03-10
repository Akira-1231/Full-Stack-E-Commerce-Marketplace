const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

const {body} = require('express-validator');
const validateRegister = [
    ...['firstName','lastName','password'].map(field =>
        body(field).notEmpty().withMessage(`${field} is required`)
    ),
    body('email').isEmail().withMessage('Email must be valid')
];

const validateLogin = [
    body('email')
    .notEmpty().withMessage('Email is required')
    .bail()
    .isEmail().withMessage('Email must be valid'),
    body('password').notEmpty().withMessage('Password is required')
];

const {registerAdmin,loginAdmin} = require('../controllers/adminController');
const adminController = require('../controllers/adminController');

router.post('/register',validateRegister,registerAdmin);
router.post('/login',validateLogin,loginAdmin);

router.get('/users', authMiddleware, adminController.getAllUsers);
router.put('/users/:id', authMiddleware, adminController.updateUser);
router.get('/users/:id', authMiddleware, adminController.getUser);
router.patch('/users/:id/disable', authMiddleware, adminController.disableUser);
router.delete('/users/:id', authMiddleware, adminController.deleteUser);
router.get('/users/:userId/listings', authMiddleware, adminController.getUserListings);
router.get('/users/:userId/reviews', authMiddleware, adminController.getUserReviews);

router.get('/reviews', authMiddleware, adminController.getAllReviews);
router.post('/reviews/search', authMiddleware, adminController.searchReviews);
router.put('/reviews/:reviewId/visibility', authMiddleware, adminController.toggleReviews)

router.get('/orders/logs', authMiddleware, adminController.getSalesLogs);
router.get('/orders/export/json', authMiddleware, adminController.exportSalesAsJSON);
router.get('/orders/export/csv', authMiddleware, adminController.exportSalesAsCSV);

router.get('/listings/:listingId', authMiddleware, adminController.getListing);
router.get('/listings', authMiddleware, adminController.getAllListings);
router.patch('/listings/:listingId', authMiddleware, adminController.updateListing);
router.patch('/listings/:listingId/disable', authMiddleware, adminController.disableListing);
router.delete('/listings/:listingId', authMiddleware, adminController.deleteListing);
router.get('/listings/:listingId/reviews', authMiddleware, adminController.getListingReviews);

module.exports = router;