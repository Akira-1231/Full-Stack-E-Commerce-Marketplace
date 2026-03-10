const Order = require('../models/order');
const User = require('../models/user');
const Phone = require('../models/phone');
const Cart = require('../models/cart');
const { validationResult } = require('express-validator');
const { logDeliveryNotification } = require("../utils/notifyUser");
const { logOrderPlacement } = require("../utils/notifyAdmin");

const getAllOrders = async (req, res) => {
    try {
        const userId = req.params.userId;
        const userDoc = await User.findById(userId);
        if (!userDoc) {
            return res.status(404).json({ message: 'User not found' });
        }
        const orders = await Order.find({ user: userId })
            .lean();
        console.log(orders);

        const formatted = orders.map(order => ({
            id: order._id,
            time: order.createdAt.toISOString(),
            total: order.totalAmount,
            adress: order.shippingAddress,
            items: order.items.map(item => {
                const phone = item;
                return {
                    _id: phone.phone,
                    title: phone.title,
                    image: phone.image,
                    price: phone.price,
                    qty: item.quantity,
                    status: item.status || order.status,
                    seller_full_name: phone.seller_full_name
                };
            })
        }));

        res.json(formatted);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getSpecificOrder = async (req, res) => {
    try {
        const orderId = req.params.orderId;
        const userId = req.user.userId;
        const order = await Order.findOne({ _id: orderId, user: userId })
            .populate({
                path: 'items.phone',
                select: 'title price'
            });
        if (order.status.toLowerCase() === 'delivered' && !order.isNotifiedUser) {
            order.isNotifiedUser = true;
            await order.save();
        }

        if (order.status.toLowerCase() !== 'pending' && !order.isNotifiedAdmin) {
            order.isNotifiedAdmin = true;
            await order.save();
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const createOrder = async (req, res) => {
    try {
        // const errors = validationResult(req);
        // if (!errors.isEmpty()) {
        //     return res.status(400).json({errors: errors.array()});
        // }

        const { user, totalAmount, items, shippingAddress } = req.body;
        const orderItems = [];

        for (const item of items) {
        const phone = await Phone.findById(item.phone).populate('seller', 'firstName lastName');

            if (!phone) {
                return res.status(404).json({ message: `Phone not found: ${item.phone}` });
            }

            orderItems.push({
                phone: phone._id,
                title: phone.title,
                image: phone.image,
                quantity: item.quantity,
                price: item.price,
                seller_full_name: `${phone.seller.firstName} ${phone.seller.lastName}`
            });
        }

        const order = new Order({
            user,
            totalAmount,
            items: orderItems,
            shippingAddress,
            isNotifiedUser: false,
            isNotifiedAdmin: false
        });
        
        await order.save();

        // Decrease stock for each phone ordered without triggering full document validation
        for (const item of order.items) {
            await Phone.updateOne(
                { _id: item.phone },
                { $inc: { stock: -item.quantity } }
            );
        }

        logOrderPlacement(user.email, order._id, order.totalAmount);

        const { broadcastToAdmins, sendToUser } = req.app.locals;
        const orderData = order.toObject();
        broadcastToAdmins({
            msg: `New order received\nOrder@ No.${orderData._id}`,
            order: orderData
        });
        sendToUser(user, {
            msg: `Your Order has been delivered\nOrder No.${orderData._id}`,
            order: orderData
        });

        res.status(201).json(order);
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: error.message });
    }
}

const updateOrderPaid = async (req, res) => {
    try {
        const { orderId } = req.params;
        const status = "Processing";

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        if (order.status == "Pending") {
            order.status = status;
            await order.save();
        } else {
            return res.status(400).json({ message: 'Order is not pending' });
        }

        const phoneIds = order.items.map(item => item.phone);
        const products = await Phone.find({ _id: { $in: phoneIds } });
        for (const product of products) {
            const item = order.items.find(i => i.phone.equals(product._id));
            if (item) {
                product.stock -= item.quantity;
                await product.save();
            }
        }
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const updateOrderStatus = async (req, res) => {
    try {
        const userId = req.user.userId;
        const orderId = req.params.orderId;
        const { status } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (!user.isAdmin) {
            return res.status(403).json({ message: 'Only admins can update order status' });
        }

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        order.status = status;

        if (status === 'Delivered' && order.isNotifiedUser === false) {
            await logDeliveryNotification(user.email, order._id);
            const { sendToUser } = req.app.locals;
            const deliveredData = order.toObject();
            sendToUser(order.user.toString(), { msg: 'Your Order has been deliverd', order: deliveredData });
            broadcastToAdmins({
                msg: `Order No.${order._id} has been delivered`,
                order: deliveredData
            });
            order.isNotifiedUser = true;
        }

        await order.save();

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const deleteOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        if (order.status == "Processing") {
            const phoneIds = order.items.map(item => item.phone);
            const products = await Phone.find({ _id: { $in: phoneIds } });
            for (const product of products) {
                const item = order.items.find(i => i.phone.equals(product._id));
                if (item) {
                    product.stock += item.quantity;
                    await product.save();
                }
            }
        }
        await order.updateOne({ status: 'Cancelled' });
        res.json({ message: 'Order cancelled successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports = {
    getAllOrders,
    getSpecificOrder,
    createOrder,
    updateOrderPaid,
    updateOrderStatus,
    deleteOrder
};