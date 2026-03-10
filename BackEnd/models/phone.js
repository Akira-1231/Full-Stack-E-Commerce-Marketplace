const mongoose = require('mongoose');

const phoneSchema = new mongoose.Schema({
    title: { type: String, required: true },
    brand: { type: String, required: true },
    image: { type: String, required: true },
    stock: { type: Number, required: true },
    price: { type: Number, required: true },
    release_date: { type: Date },
    rating: { type: Number, default: 0 },

    disabled: { type: Boolean, default: false },

    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seller_full_name: { type: String },

    reviews: [{
        reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: Number,
        comment: String,
        hidden: { type: Boolean, default: false }
    }]
}, { timestamps: true });

module.exports = mongoose.model('Phone', phoneSchema, 'phone');