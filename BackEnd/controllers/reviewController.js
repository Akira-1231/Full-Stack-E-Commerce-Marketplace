const Review = require('../models/review');
const Phone = require('../models/phone');
const User = require('../models/user');


const getListingComments = async (req, res) => {
    try {
        const { userId } = req.params;

        const listings = await Phone.find({ seller: userId }, '_id title');

        if (!listings.length) {
            return res.status(200).json({ message: 'No listings found for this user', data: [] });
        }

        const listingIds = listings.map(phone => phone._id);

        const reviews = await Review.find({
            $or: [
                { listing: { $in: listingIds } },
                { reviewer: userId }
            ]
            })
            .populate('reviewer', 'firstName lastName email')
            .populate({
                path: 'listing',
                select: 'title seller',
                populate: {
                    path: 'seller',
                    select: '_id'
                }
            });

        const formatted = reviews.map(review => ({
            reviewId: review._id,
            phoneTitle: review.listing.title,
            reviewerId: review.reviewer?._id,
            reviewerName: `${review.reviewer.firstName} ${review.reviewer.lastName}`,
            reviewerEmail: review.reviewer.email,
            sellerId: review.listing?.seller?._id,
            rating: review.rating,
            comment: review.comment,
            hidden: review.hidden
        }));

        res.json(formatted);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch comments', error: err.message });
    }
};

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

module.exports = { getListingComments, toggleCommentHidden, submitComment };