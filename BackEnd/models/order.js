const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    phone: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Phone',
        required: true
    },
    title: { type: String, required: true },
    image: { type: String, required: true },
    seller_full_name: { type: String },
    quantity: {
        type: Number,
        required: true,
        min:1
    },
    price: {
        type: Number,
        required: true
    }
});

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    totalAmount: {
        type: Number,
        required: true
    },
    items: [orderItemSchema],
    status: {
        type: String,
        enum: ['Pending','Processing','Delivered','Cancelled'],
        default: 'Delivered'
    },
    shippingAddress: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    isNotifiedUser: { type: Boolean, default: false},
    isNotifiedAdmin:{ type: Boolean, default: false}
});


module.exports = mongoose.model('Order', orderSchema, 'orders');