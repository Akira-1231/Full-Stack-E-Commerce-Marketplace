const mongoose = require('mongoose');

const wishlistItemSchema = new mongoose.Schema({
    phone: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Phone',
        required: true
    }
});

const wishlistSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [wishlistItemSchema]
}, { timestamps: true });

module.exports = mongoose.model('Wishlist', wishlistSchema, 'wishlist');