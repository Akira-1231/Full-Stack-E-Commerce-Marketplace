const mongoose = require('mongoose');
const MONGO_URI = 'mongodb://localhost:27017/oldphonedeals';

(async () => {
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

    // 把所有存在 disabled 且等于 "" 的文档，改成 disabled:true
    await mongoose.connection.db.collection('phone').updateMany(
        { disabled: { $exists: true, $eq: "" } },
        { $set: { disabled: true } }
    );

    // 可选：移除原来的空字符串字段
    await mongoose.connection.db.collection('phone').updateMany(
        { disabled: { $exists: true, $eq: true } },
        { $unset: { disabled: "" } }
    );

    // 然后再次把那些没有 disabled 字段的，显式设置为 false
    await mongoose.connection.db.collection('phone').updateMany(
        { disabled: { $exists: false } },
        { $set: { disabled: false } }
    );

    console.log('✅ Disabled 字段已全部标准化为 Boolean 类型');
    await mongoose.disconnect();
})();