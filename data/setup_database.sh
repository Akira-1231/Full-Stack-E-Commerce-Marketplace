#!/bin/bash
set -e   # 只要一个命令出错就退出脚本

# === MongoDB configuration ===
MONGO_URI="mongodb://localhost:27017"
DB_NAME="oldphonedeals"

# === File paths ===
PHONE_JSON="phonelisting_updated.json"
USER_JSON="userlist_fixed.json"
IMAGE_DIR="phone_default_images"
DATA_DIR="./data"
SCRIPT_DIR="../BackEnd/scripts"

## === 1. 预处理 JSON 数据 ===
#echo "🔐 1. 加密所有用户密码..."
#node "${SCRIPT_DIR}/encryptUsers.js"
#
#echo "🖼️ 2. 更新商品图片引用..."
#node "${SCRIPT_DIR}/updateImages.js"

# === 2. 重置并导入 JSON ===

# === Step 1: Drop the database ===
echo "Dropping existing database: $DB_NAME"
mongosh "$MONGO_URI/$DB_NAME" --eval "db.dropDatabase()"

# === Step 2: Import JSON files ===
echo "Importing $PHONE_JSON into $DB_NAME.phone"
mongoimport --uri "$MONGO_URI" --db "$DB_NAME" --collection phone --file "$PHONE_JSON" --jsonArray

echo "Importing $USER_JSON into $DB_NAME.user"
mongoimport --uri "$MONGO_URI" --db "$DB_NAME" --collection user --file "$USER_JSON" --jsonArray

# === Step 3: Import images into GridFS (photo collection) ===
echo "Importing images from $IMAGE_DIR into GridFS ($DB_NAME.photo)"

for image in "$IMAGE_DIR"/*; do
  if [[ -f "$image" ]]; then
    filename=$(basename "$image")
    echo "Importing $filename"
    mongofiles --uri "$MONGO_URI" --db "$DB_NAME" --prefix "photo" put "$image"
  fi
done

echo "All data and images have been imported into MongoDB."

# === 3. 抽取评论 ===
echo "📑 6. 从 phone 文档抽取 reviews 到 review 集合"
node "${SCRIPT_DIR}/migrateReviews.js"

# === 4. 标准化 disabled 字段 ===
echo "🔧 7. 将 disabled 规范为 Boolean"
node "${SCRIPT_DIR}/migrateDisabled.js"

# === 5. 类型转换：string -> ObjectId ===
echo "🔄 8. 将 review.reviewer 从 string 转为 ObjectId"
mongosh "${MONGO_URI}/${DB_NAME}" <<EOF
db.review.find({ reviewer: { \$type: "string" } }).forEach(function(doc) {
  try {
    db.review.updateOne(
      { _id: doc._id },
      { \$set: { reviewer: new ObjectId(doc.reviewer) } }
    );
    print("✅ review:", doc._id);
  } catch (e) {
    print("❌ review error:", doc._id, e);
  }
});
EOF

echo "🔄 9. 将 phone.seller   从 string 转为 ObjectId"
mongosh "${MONGO_URI}/${DB_NAME}" <<EOF
db.phone.find({ seller: { \$type: "string" } }).forEach(function(doc) {
  try {
    db.phone.updateOne(
      { _id: doc._id },
      { \$set: { seller: new ObjectId(doc.seller) } }
    );
    print("✅ phone:", doc._id);
  } catch (e) {
    print("❌ phone error:", doc._id, e);
  }
});
EOF

echo "🎉 数据库初始化完成！"