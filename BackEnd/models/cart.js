const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
    phone: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Phone',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    }
});

const cartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [cartItemSchema]
    // ,
    // totalAmount: {
    //     type: Number,
    //     default: 0
    // }
}, { timestamps: true });

// cartSchema.pre('save', function(next) {
//     // this.totalAmount = this.items.reduce((total, item) => {
//     //     return total + (item.price * item.quantity);
//     // }, 0);
//     next();
// });

module.exports = mongoose.model('Cart', cartSchema, 'cart');