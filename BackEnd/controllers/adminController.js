const User = require('../models/user');
const Phone = require('../models/phone');
const Review = require('../models/review');
const Order = require('../models/order');
const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const generateToken = require('../utils/generateToken');

const registerAdmin = async (req, res)=>{
    const errors = validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({errors:errors.array()});
        }
    try {
        const firstName = req.body.firstName;
        const lastName = req.body.lastName;
        const email = req.body.email;
        const password = req.body.password;

        const existingAdmin = await User.findOne({email:email});
        if(existingAdmin){
            return res.status(400).json({message:'email has been registered, please login using this email'});
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newAdmin = new User({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            isAdmin: true
        });

        await newAdmin.save();

        res.status(201).json({
            message:'Register successfully!',
            adminemail:email
        });


    }catch(err){
        console.error('register error',err);
        res.status(500).json({message:'Register Error!'});
    }
}

const loginAdmin = async(req, res)=>{
    const errors = validationResult(req);
            if(!errors.isEmpty()){
                return res.status(400).json({errors:errors.array()});
            }
    try{
        const email = req.body.email;
        const password = req.body.password;

        const admin = await User.findOne({email:email}).select('+password');
        if(!admin || !admin.isAdmin){
            return res.status(400).json({message:'Admin not found or not authorized!'});

        }
        const isPasswordMatch = await bcrypt.compare(password, admin.password);
        if(!isPasswordMatch){
            return res.status(400).json({message:'Password does not match!'});
        }

        const token = generateToken(admin._id);

        res.json({
            message:'Login Successfully!',
            token:token,
            admin:{
                id: admin._id,
                firstName: admin.firstName,
                lastName: admin.lastName,
                email: admin.email,
                isAdmin: admin.isAdmin
            }
        });
    }catch(err){
        console.error('Login Error',err);
        res.status(500).json({message:'Login Error'});
    }
};

const getUser = async (req, res) => {
    try {
        const userId = req.params.id;

        const user = await User.findById(userId).select('firstName lastName email isAdmin active lastLogin'); // 排除 password 字段
        if (!user) {
            return res.status(404).json({message: 'User not found'});
        }
        res.json(user);
    } catch (err) {
        console.error('Get User Error:', err);
        res.status(500).json({ message: 'Error retrieving user info' });
    }
};
const getAllUsers = async (req, res) => {
    try {
        const { search } = req.query;
        let query = {};

        if (search) {
            const regex = new RegExp(search, 'i');
            query = {
                $or: [
                    { firstName: regex },
                    { lastName: regex },
                    { email: regex }
                ]
            };
        }

        const users = await User.find(query);
        res.json(users);
    } catch (err) {
        console.error("Get Users Error", err);
        res.status(500).json({ message: "Error retrieving users" });
    }
};

const updateUser = async (req, res) => {
    try {
        const { firstName, lastName, email } = req.body;
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { firstName, lastName, email },
            { new: true }
        );
        res.json({ message: "User updated", user });
    } catch (err) {
        console.error("Update User Error", err);
        res.status(500).json({ message: "Update failed" });
    }
};

const disableUser = async (req, res) => {
    try {
        const { active } = req.body;
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { active },
            { new: true }
        );
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({
            message: `User has been ${active ? 'enabled' : 'disabled'}.`,
            user: { id: user._id, active: user.active }
        });
    } catch (err) {
        console.error('toggleUserActive Error', err);
        res.status(500).json({ message: 'Failed to toggle user status' });
    }
};

const deleteUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: "User deleted" });
    } catch (err) {
        res.status(500).json({ message: "Failed to delete user" });
    }
};

const getUserListings = async (req, res) => {
    try {
        const userId = req.params.userId;
        const listings = await Phone.find({ seller: userId });

        res.json({ listings });
    } catch (err) {
        console.error('Get User Listings Error', err);
        res.status(500).json({ message: 'Error retrieving user listings' });
    }
};

const getUserReviews = async (req, res) => {
    try {
        const userId = req.params.userId;
        const reviews = await Review.find({ reviewer: userId }).populate('listing', 'title');
        const formatted = reviews.map(r => ({
            _id:           r._id,
            rating:        r.rating,
            comment:       r.comment,
            hidden:        r.hidden,
            listingTitle:  r.listing ? r.listing.title : '(deleted)'
        }));
        res.json({ reviews: formatted });
    } catch (err) {
        console.error('Get User Reviews Error', err);
        res.status(500).json({ message: 'Error retrieving user reviews' });
    }
};

//Listing Management
const getAllListings = async (req, res) => {
    try {
        const { search, brand } = req.query;
        const filter = {};
        if (search) {
            filter.title = new RegExp(search, 'i');
        }
        if (brand) {
            filter.brand = brand;
        }
        
        const listings = await Phone.find(filter)
            .populate('seller', 'firstName lastName');
        res.json(listings);
    } catch (err) {
        console.error('Get Listings Error', err);
        res.status(500).json({ message: 'Error retrieving listings' });
    }
};

const getListing = async (req, res) => {
    try {
        const { listingId } = req.params;

        const listing = await Phone.findById(listingId)
            .populate('seller', 'firstName lastName email')
            .populate('reviews.reviewer', 'firstName lastName email');

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }

        res.json(listing);
    } catch (err) {
        console.error('Get Listing Error', err);
        res.status(500).json({ message: 'Error retrieving listing' });
    }
};

const updateListing = async (req, res) => {
    try {
        const { listingId } = req.params;
        const { title, price, stock } = req.body;
        const updated = await Phone.findByIdAndUpdate(
            listingId,
            { title, price, stock },
            { new: true }
        );
        if (!updated) {
            return res.status(404).json({ message: 'Listing not found' });
        }
        res.json({ message: 'Listing updated', listing: updated });
    } catch (err) {
        console.error('Update Listing Error', err);
        res.status(500).json({ message: 'Error updating listing' });
    }
};

const disableListing = async (req, res) => {
    try {
        const { listingId } = req.params;
        const { disabled } = req.body;
        const updated = await Phone.findByIdAndUpdate(
            listingId,
            { disabled },
            { new: true }
        );
        if (!updated) {
            return res.status(404).json({ message: 'Listing not found' });
        }res.json({
            message: `Listing has been ${disabled ? 'disabled' : 'enabled'}.`,
            listing: updated
        });
    } catch (err) {
        console.error('Disable Listing Error', err);
        res.status(500).json({ message: 'Error toggling listing status' });
    }
};

const deleteListing = async (req, res) => {
    try {
        const { listingId } = req.params;
        const deleted = await Phone.findByIdAndDelete(listingId);
        if (!deleted) {
            return res.status(404).json({ message: 'Listing not found' });
        }
        res.json({ message: 'Listing deleted' });
    } catch (err) {
        console.error('Delete Listing Error', err);
        res.status(500).json({ message: 'Error deleting listing' });
    }
};

const getListingReviews = async (req, res) => {
    try {
        const { listingId } = req.params;
        const listing = await Phone.findById(listingId).select('reviews');
        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }
        res.json({ reviews: listing.reviews });
    } catch (err) {
        console.error('Get Listing Reviews Error', err);
        res.status(500).json({ message: 'Error retrieving listing reviews' });
    }
};

// Review Moderation
const getAllReviews = async (req, res) => {
    try{
        const reviews = await Review.find()
            .populate('reviewer', 'firstName lastName email')
            .populate('listing', 'title')

        res.json(reviews)
    }catch(error){
        console.error('Error fetching reviews:', error);
        res.status(500).json({ message: 'Error fetching reviews' });
    }
}

const searchReviews = async (req, res) => {
    try{
        const { keyword } = req.body

        if (!keyword || keyword.trim() === '') {
            return res.status(400).json({ message: 'Keyword cannot be empty' });
        }

        const regex = new RegExp(keyword, "i")

        const reviewers = await User.find({
            $or: [
                { firstName: regex },
                { lastName: regex },
                { email: regex }
            ]
        }).select('_id');

        const listings = await Phone.find({
            $or: [
                { title: regex },
                { brand: regex }
            ]
        }).select('_id');

        const reviews = await Review.find({
            $or : [
                { reviewer: { $in: reviewers.map(r => r._id) } },
                { comment: regex },
                { listing: { $in: listings.map(l => l._id) } }
            ]
        })
            .populate('reviewer', 'firstname lastname email')
            .populate('listing', 'title')

        res.json({ reviews })
    }catch (error){
        console.error('Error fetching reviews:', error);
        res.status(500).json({ message: 'Error fetching reviews' });
    }
}
const toggleCommentHidden = async (req, res) => {
    try {
        const { reviewId } = req.params;

        const review = await Review.findById(reviewId);
        if (!review) return res.status(404).json({ message: 'Review not found' });
        console.log(review)
        review.hidden = !review.hidden;
        await review.save();

        // Sync hidden status and ratings back to the Phone document
        const phone = await Phone.findById(review.listing);
        if (phone) {
          // Fetch all reviews for this phone
          const allReviews = await Review.find({ listing: review.listing });
          // Map to phone.reviews format
          phone.reviews = allReviews.map(r => ({
            reviewer: r.reviewer,
            rating: r.rating,
            comment: r.comment,
            hidden: r.hidden 
          }));
          // Recalculate and update phone rating
          const ratings = allReviews.map(r => r.rating);
          phone.rating = ratings.length
            ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2))
            : 0;
          await phone.save();
        }

        res.json({
            message: `Review has been ${review.hidden ? 'hidden' : 'shown'} successfully`,
            hidden: review.hidden
        });
    } catch (err) {
        res.status(500).json({ message: 'Failed to toggle review visibility', error: err.message });
    }
};

const submitComment = async (req, res) => {
    try {
        // const { phoneId } = req.params;
        const { phoneId, reviewerId, rating, comment } = req.body;

        const mongoose = require('mongoose')
        const reviewerObjectId = new mongoose.Types.ObjectId(reviewerId);
        const phoneObjectId = new mongoose.Types.ObjectId(phoneId);

        const phone = await Phone.findById(phoneId);
      
        if (!phone) {
            return res.status(404).json({ message: 'Phone not found' });
        }

        const review = new Review({
            reviewer: reviewerObjectId,
            listing: phoneObjectId,
            rating: Number(rating),
            comment
        });

        await review.save();

        phone.reviews.push({
            reviewer: reviewerId,
            rating: Number(rating),
            comment,
            hidden: false
        });

        // Ensure hidden is a boolean for all reviews
        phone.reviews = phone.reviews.map(r => ({
          ...r,
          hidden: !!r.hidden
        }));

        const allRatings = phone.reviews.map(r => r.rating);
        const avgRating = allRatings.reduce((sum, r) => sum + r, 0) / allRatings.length;
        phone.rating = Number(avgRating.toFixed(2));

        await phone.save();

        return res.status(201).json({
            message: 'Review submitted successfully',
            review,
            updatedRating: phone.rating
        });
    } catch (err) {
        console.error('Error saving review:', err);
        return res.status(500).json({ message: 'Server error' });
    }
}

const toggleReviews = async (req, res) => { try {
        const { reviewId } = req.params;

        const review = await Review.findById(reviewId);
        if (!review) return res.status(404).json({ message: 'Review not found' });
        console.log(review)
        review.hidden = !review.hidden;
        await review.save();

        // Sync hidden status and ratings back to the Phone document
        const phone = await Phone.findById(review.listing);
        if (phone) {
          // Fetch all reviews for this phone
          const allReviews = await Review.find({ listing: review.listing });
          // Map to phone.reviews format
          phone.reviews = allReviews.map(r => ({
            reviewer: r.reviewer,
            rating: r.rating,
            comment: r.comment,
            hidden: r.hidden 
          }));
          // Recalculate and update phone rating
          const ratings = allReviews.map(r => r.rating);
          phone.rating = ratings.length
            ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2))
            : 0;
          await phone.save();
        }

        res.json({
            message: `Review has been ${review.hidden ? 'hidden' : 'shown'} successfully`,
            hidden: review.hidden
        });
    } catch (err) {
        res.status(500).json({ message: 'Failed to toggle review visibility', error: err.message });
    }
}

const getSalesLogs = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'firstName lastName email')
            .populate('items.phone items.seller_full_name', 'title brand image');

        const formattedLogs = orders.map(order => ({
            id: order._id,
            timestamp: order.createdAt,
            buyerName: `${order.user.firstName} ${order.user.lastName}`,
            email: order.user.email,
            status: order.status,
            shippingAddress: order.shippingAddress,
            items: order.items.map(item => ({
                phoneTitle: item.phone.title,
                seller_full_name: item.seller_full_name,
                brand: item.phone.brand,
                quantity: item.quantity,
                image: item.phone.image,
                price: item.price,
                subtotal: item.quantity * item.price
            })),
            totalAmount: order.totalAmount
        }));

        res.json(formattedLogs);
    } catch (err) {
        console.error('Error fetching sales logs:', err);
        res.status(500).json({ message: 'Failed to retrieve sales logs', error: err.message });
    }
};

const exportSalesAsJSON = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'firstName lastName email')
            .populate('items.phone', 'title brand');

        const logs = orders.map(order => ({
            timestamp: order.createdAt,
            buyerName: `${order.user.firstName} ${order.user.lastName}`,
            email: order.user.email,
            status: order.status,
            shippingAddress: order.shippingAddress,
            items: order.items.map(i => ({
                phoneTitle: i.phone.title,
                brand: i.phone.brand,
                quantity: i.quantity,
                price: i.price,
                subtotal: i.quantity * i.price
            })),
            totalAmount: order.totalAmount
        }));

        res.setHeader('Content-Disposition', 'attachment; filename=sales.json');
        res.json(logs);
    } catch (err) {
        res.status(500).json({ message: 'Failed to export sales', error: err.message });
    }
};

const { Parser } = require('json2csv');

const exportSalesAsCSV = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'firstName lastName email')
            .populate('items.phone', 'title brand');

        // Flatten data for CSV
        const csvData = [];

        orders.forEach(order => {
            order.items.forEach(item => {
                csvData.push({
                    Timestamp: order.createdAt,
                    Buyer: `${order.user.firstName} ${order.user.lastName}`,
                    Email: order.user.email,
                    Status: order.status,
                    Phone: item.phone.title,
                    Brand: item.phone.brand,
                    Quantity: item.quantity,
                    Price: item.price,
                    Subtotal: item.quantity * item.price,
                    Total: order.totalAmount,
                    ShippingAddress: order.shippingAddress
                });
            });
        });

        const parser = new Parser();
        const csv = parser.parse(csvData);

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=sales.csv');
        res.status(200).send(csv);
    } catch (err) {
        res.status(500).json({ message: 'Failed to export CSV', error: err.message });
    }
};

module.exports = {
    registerAdmin,
    loginAdmin,
    getUser,
    getAllUsers,
    updateUser,
    disableUser,
    deleteUser,
    getUserListings,
    getUserReviews,
    getAllReviews,
    searchReviews,
    toggleReviews,
    getSalesLogs,
    exportSalesAsJSON,
    exportSalesAsCSV,
    getListing,
    getAllListings,
    updateListing,
    disableListing,
    deleteListing,
    getListingReviews
};