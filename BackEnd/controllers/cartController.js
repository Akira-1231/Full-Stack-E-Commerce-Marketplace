const Cart = require('../models/cart');
const Phone = require('../models/phone');
const User = require('../models/user');
const { validationResult } = require('express-validator');

const getCart = async (req, res) => {
    try {
        const userId = req.user.userId;

        const cart = await Cart.findOne({ user: userId }).lean();


        if (!cart || !cart.items.length) {
            return res.json({ cart: [] });
        }


        const phoneIds = cart.items.map(item => item.phone);

        const phones = await Phone.find({ _id: { $in: phoneIds } })
            .populate({
                path: 'seller',
                model: 'User',
                select: 'firstName lastName'
            })
            .lean();


        const formatted = cart.items.map(item => {
            const phone = phones.find(p => p._id.toString() === item.phone.toString());
            return {
                _id: phone._id,
                title: phone.title,
                image: phone.image,
                price: phone.price,
                stock: phone.stock,
                qty: item.quantity,
                seller_full_name: `${phone.seller.firstName} ${phone.seller.lastName}`
            };
        });

        res.json({ cart: formatted });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const items = req.body.cart;
        if (!Array.isArray(items)) {
            return res.status(400).json({ message: 'Invalid items format' });
        }

        let cart = await Cart.findOne({ user: userId });
        if (!cart) {
            cart = new Cart({ user: userId, items: [] });
        } else {
            cart.items = [];
        }

        for (const { _id: phoneId, qty: quantity } of items) {
            const phone = await Phone.findById(phoneId);
            if (!phone) {
                return res.status(404).json({ message: `Phone not found!` });
            }
            if (phone.stock < quantity) {
                return res.status(409).json({ message: `Insufficient stock for phone!` });
            }
            cart.items.push({ phone: phoneId, quantity });
        }

        await cart.save();


        const phoneIds = cart.items.map(item => item.phone);


        const phones = await Phone.find({ _id: { $in: phoneIds } })
            .populate({
                path: 'seller',
                model: 'User',
                select: 'firstName lastName'
            })
            .lean();


        const formatted = cart.items.map(item => {

            const phone = phones.find(p => p._id.toString() === item.phone.toString());
            return {
                _id: phone._id,
                title: phone.title,
                image: phone.image,
                price: phone.price,
                stock: phone.stock,
                qty: item.quantity,
                seller_full_name: `${phone.seller.firstName} ${phone.seller.lastName}`
            };
        });

        return res.json({ cart: formatted });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCart,
    updateCart
};