const Phone = require('../models/phone');
const User = require('../models/user');

// get phone lists
const getPhoneList = async (req, res) => {
    try {
        const {
            partition = 1,
            keyword = null,
            brand = null,
            lowest_price = 0,
            highest_price = 0x3f3f3f3f,
            sort = null,
            _id = null,
            exp0 = false,
            expDisabled = false,
        } = req.body;

        const filter = {
            price: {
                $gte: Number(lowest_price),
                $lte: Number(highest_price)
            },
            stock: exp0 ? { $gt: 0 } : { $gte: 0 },
        }
        if (!expDisabled) {
            filter.$or = [
                { disabled: false },
                { disabled: { $exists: false } }
            ];
        }

        if (keyword && keyword.trim() !== '') {
            filter.title = { $regex: keyword, $options: 'i' };
        }

        const { ObjectId } = require('mongodb')

        if (_id && typeof _id === 'string' && _id.trim() !== '') {
            try {
                filter._id = new ObjectId(_id.trim())
            } catch (e) {
                return res.status(400).json({ message: 'Invalid _id format' })
            }
        }

        if (brand && brand.trim() !== '') {
            filter.brand = { $regex: brand, $options: 'i' };
        }

        console.log('Filter:', JSON.stringify(filter));

        // total search results
        const totalResults = await Phone.countDocuments(filter);

        // total pages
        const totalPages = Math.ceil(totalResults / 8);

        let sortCondition = {};
        switch (sort) {
            case 'asc_price':
                sortCondition = { price: 1 };
                break;
            case 'desc_price':
                sortCondition = { price: -1 };
                break;
            case 'asc_release_date':
                sortCondition = { createdAt: 1 };
                break;
            case 'desc_release_date':
                sortCondition = { createdAt: -1 };
                break;
            case 'best_seller':
                sortCondition = { "averageRating": -1 };
                break;
            case 'lowest_stock':
                sortCondition = { stock: 1 };
                break;
            default:
                sortCondition = { createdAt: -1 };
        }

        // pipeline for aggregation
        const pipeline = [
            { $match: filter },
            {
                $lookup: {
                    from: 'user',
                    localField: 'seller',
                    foreignField: '_id',
                    as: 'seller_info'
                }
            },
            {
                $addFields: {
                    seller_info: { $ifNull: [{ $arrayElemAt: ['$seller_info', 0] }, {}] },
                    reviews: { $ifNull: ['$reviews', []] }
                }
            },
            {
                $addFields: {
                    rating: {
                        $cond: {
                            if: { $eq: [{ $size: "$reviews" }, 0] },
                            then: 0,
                            else: { $avg: "$reviews.rating" }
                        }
                    },
                    totalReviews: { $size: "$reviews" },
                    seller_full_name: {
                        $concat: [
                            { $ifNull: ["$seller_info.firstName", ""] },
                            " ",
                            { $ifNull: ["$seller_info.lastName", ""] }
                        ]
                    }
                }
            }
        ];


        if (sort === 'best_seller') {
            pipeline.push({
                $match: { totalReviews: { $gte: 2 } }
            });
        }

        pipeline.push({ $sort: sortCondition });

        pipeline.push({ $skip: (partition - 1) * 8 });
        pipeline.push({ $limit: 8 });

        pipeline.push({
            $project: {
                _id: 1,
                title: 1,
                brand: 1,
                image: 1,
                stock: 1,
                seller: 1,
                price: 1,
                release_date: 1,
                reviews: 1,
                rating: 1,
                seller_full_name: 1
            }
        });

        // console.log('pipeline:', pipeline);

        const [brandAggregation, priceAggregation] = await Promise.all([
            Phone.aggregate([
                { $match: filter },
                { $group: { _id: "$brand" } },
                { $project: { _id: 0, brand: "$_id" } }
            ]),
            Phone.aggregate([
                { $match: filter },
                {
                    $group: {
                        _id: null,
                        min_price: { $min: "$price" },
                        max_price: { $max: "$price" }
                    }
                },
                { $project: { _id: 0, min_price: 1, max_price: 1 } }
            ])
        ]);

        const brandList = brandAggregation.map(b => b.brand);
        const { min_price = 0, max_price = 0 } = priceAggregation[0] || {};


        // phone lists with ratings and seller info
        const phoneLists = await Phone.aggregate(pipeline);

        // Populate reviewer_full_name for each review
        const reviewerIds = Array.from(new Set(phoneLists.flatMap(phone => phone.reviews.map(r => r.reviewer))));
        const reviewerUsers = await User.find({ _id: { $in: reviewerIds } }).select('firstName lastName');
        const reviewerMap = {};
        reviewerUsers.forEach(u => {
            reviewerMap[u._id.toString()] = `${u.firstName || ''} ${u.lastName || ''}`.trim();
        });
        const enhancedPhoneLists = phoneLists.map(phone => ({
            ...phone,
            reviews: phone.reviews.map(r => ({
                ...r,
                reviewer_full_name: reviewerMap[r.reviewer.toString()] || ''
            }))
        }));

        res.status(200).json({
            phone_list: enhancedPhoneLists,
            total_pages: totalPages,
            brand_list: brandList,
            min_price,
            max_price
        });
    } catch (error) {
        console.error('Error fetching phones:', error);
        res.status(500).json({ message: 'Error fetching  phones' });
    }
}

const mongoose = require('mongoose');

const createListing = async (req, res) => {
    try {
        const { title, brand, image, stock, price, seller } = req.body;

        if (!seller) {
            return res.status(400).json({ message: 'Seller ID is required' });
        }

        const newPhone = new Phone({
            title,
            brand,
            image,
            stock,
            price,
            seller: new mongoose.Types.ObjectId(seller)
        });

        await newPhone.save();

        res.status(201).json({ message: 'Listing created successfully', phone: newPhone });
    } catch (err) {
        res.status(500).json({ message: 'Failed to create listing', error: err.message });
    }
};

const getUserListings = async (req, res) => {
    try {
        const { userId } = req.params;
        const listings = await Phone.find({ seller: userId });
        res.json(listings);
    } catch (err) {
        res.status(500).json({ message: 'Failed to retrieve listings', error: err.message });
    }
};

const toggleListingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const listing = await Phone.findById(id);
        if (!listing) return res.status(404).json({ message: 'Listing not found' });

        listing.disabled = !(listing.disabled === true);
        await listing.save();

        res.json({ message: `Listing ${listing.disabled ? 'disabled' : 'enabled'} successfully` });
    } catch (err) {
        res.status(500).json({ message: 'Toggle failed', error: err.message });
    }
};

const deleteListing = async (req, res) => {
    try {
        const { id } = req.params;
        await Phone.findByIdAndDelete(id);
        res.json({ message: 'Listing deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to delete listing', error: err.message });
    }
};

module.exports = {
    getPhoneList,
    createListing,
    getUserListings,
    toggleListingStatus,
    deleteListing
};