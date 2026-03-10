const mongoose = require('mongoose');

const MONGO_URI = 'mongodb://localhost:27017/oldphonedeals';

const phoneSchema = new mongoose.Schema({}, { strict: false });
const reviewSchema = new mongoose.Schema({}, { strict: false });

const Phone = mongoose.model('Phone', phoneSchema, 'phone');
const Review = mongoose.model('Review', reviewSchema, 'review');

(async () => {
    await mongoose.connect(MONGO_URI);
    const phones = await Phone.find();

    const extractedReviews = [];

    phones.forEach(phone => {
        const phoneId = phone._id;
        const reviews = phone.reviews || [];

        reviews.forEach(review => {
            const boolHidden = review.hasOwnProperty('hidden');

            extractedReviews.push({
                ...review,
                hidden: boolHidden,
                listing: phoneId // 添加 listing 字段
            });
        });
    });

    if (extractedReviews.length > 0) {
        await Review.insertMany(extractedReviews);
        console.log(`✅ 成功插入 ${extractedReviews.length} 条评论到 review 集合`);
    } else {
        console.log('⚠️ 没有提取到任何 review');
    }

    await mongoose.disconnect();
})();
