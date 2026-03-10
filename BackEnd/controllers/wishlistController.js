const Wishlist = require('../models/wishlist');
const Phone = require('../models/phone');
const User = require('../models/user');
const { validationResult } = require('express-validator');

const getWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;

        const wishlist = await Wishlist.findOne({ user: userId }).lean();


        if (!wishlist || !wishlist.items.length) {
            return res.json({ wishlist: [] });
        }


        const phoneIds = wishlist.items.map(item => item.phone);

        const phones = await Phone.find({ _id: { $in: phoneIds } })
            .populate({
                path: 'seller',
                model: 'User',
                select: 'firstname lastname'
            })
            .lean();


        const formatted = wishlist.items.map(item => {
            const phone = phones.find(p => p._id.toString() === item.phone.toString());
            return {
                _id: phone._id,
                title: phone.title,
                image: phone.image,
                price: phone.price,
                stock: phone.stock,
                seller_full_name: `${phone.seller.firstname} ${phone.seller.lastname}`
            };
        });

        res.json({ wishlist: formatted });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateWishlist = async (req, res) => {
    try {
        const userId = req.user.userId;
        const items = req.body.wishlist;
        if (!Array.isArray(items)) {
            return res.status(400).json({ message: 'Invalid items format' });
        }

        let wishlist = await Wishlist.findOne({ user: userId });
        if (!wishlist) {
            wishlist = new Wishlist({ user: userId, items: [] });
        } else {
            wishlist.items = [];
        }

        for (const { _id: phoneId } of items) {
            const phone = await Phone.findById(phoneId);
            if (!phone) {
                return res.status(404).json({ message: `Phone not found!` });
            }
            wishlist.items.push({ phone: phoneId });
        }

        await wishlist.save();


        const phoneIds = wishlist.items.map(item => item.phone);


        const phones = await Phone.find({ _id: { $in: phoneIds } })
            .populate({
                path: 'seller',
                model: 'User',
                select: 'firstname lastname'
            })
            .lean();


        const formatted = wishlist.items.map(item => {

            const phone = phones.find(p => p._id.toString() === item.phone.toString());
            return {
                _id: phone._id,
                title: phone.title,
                image: phone.image,
                price: phone.price,
                stock: phone.stock,
                seller_full_name: `${phone.seller.firstname} ${phone.seller.lastname}`
            };
        });

        return res.json({ wishlist: formatted });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getWishlist,
    updateWishlist
};