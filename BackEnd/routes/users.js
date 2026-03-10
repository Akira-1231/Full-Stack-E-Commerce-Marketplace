const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

const {body} = require('express-validator');
const {
    registerUser,
    verifyEmail,
    resendVerificationEmail,
    loginUser,
    updateUserProfile,
    changePassword,
    getProfile
} = require('../controllers/userController');

const validateRegister = [
    ...['firstName','lastName','password'].map(field =>
        body(field).notEmpty().withMessage(`${field} is required`)
    ),
    body('email')
    .notEmpty().withMessage('Email is required')
    .bail()
    .isEmail().withMessage('Email must be valid')
];

const validateLogin = [
    body('email')
    .notEmpty().withMessage('Email is required')
    .bail()
    .isEmail().withMessage('Email must be valid'),
    body('password').notEmpty().withMessage('Password is required')
];


router.post('/register',validateRegister,registerUser);
router.get('/verify', verifyEmail);
router.get('/resend-verification', resendVerificationEmail);
router.post('/resend-verification', resendVerificationEmail);
router.post('/login',validateLogin,loginUser);


//const authMiddleware = require('../middlewares/authMiddleware');

// 新增的两个路由，需登录后才能访问
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateUserProfile);
router.put('/profile/password', authMiddleware, changePassword);

const {
    createListing,
    getUserListings,
    toggleListingStatus,
    deleteListing
} = require('../controllers/phoneController');

router.post('/listings', createListing);
router.get('/listings/:userId', getUserListings);
router.patch('/listings/:id/toggle', toggleListingStatus);
router.delete('/listings/:id', deleteListing);

const { getListingComments, toggleCommentHidden, submitComment } = require('../controllers/reviewController');

router.get('/reviews/:userId', getListingComments);
router.patch('/reviews/:reviewId/toggle', toggleCommentHidden);
router.post('/review', submitComment)

const {
    requestPasswordReset,
    renderResetPasswordPage,
    handleResetPassword
} = require('../controllers/userController');

router.post('/reset-password/request', requestPasswordReset);
router.route('/reset-password')
    .get(renderResetPasswordPage)
    .post(handleResetPassword);

module.exports = router;