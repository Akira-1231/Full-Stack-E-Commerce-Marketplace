#!/bin/bash

# === MongoDB configuration ===
MONGO_URI="mongodb://localhost:27017"
DB_NAME="oldphonedeals"

# === File paths ===
PHONE_JSON="phonelisting_updated.json"
USER_JSON="userlist_hashed.json"
IMAGE_DIR="phone_default_images"

echo "====== Step 1: Drop existing database ======"
mongosh "$MONGO_URI/$DB_NAME" --eval "db.dropDatabase()"

echo "====== Step 2: Import JSON data ======"
mongoimport --uri "$MONGO_URI" --db "$DB_NAME" --collection phone --file "$PHONE_JSON" --jsonArray
mongoimport --uri "$MONGO_URI" --db "$DB_NAME" --collection user --file "$USER_JSON" --jsonArray

echo "====== Step 3: Import images into GridFS ======"
for image in "$IMAGE_DIR"/*; do
  if [[ -f "$image" ]]; then
    filename=$(basename "$image")
    echo "Importing $filename"
    mongofiles --uri "$MONGO_URI" --db "$DB_NAME" --prefix "photo" put "$image"
  fi
done

echo "====== Step 4: Rename user fields ======"
mongosh --host "127.0.0.1" --port "27017" "$DB_NAME" --eval '
  print(">> Renaming firstname → firstName, lastname → lastName in user");
  db.user.updateMany({}, { $rename: { "firstname": "firstName", "lastname": "lastName" } });
  print(">> Done.");
'

echo "====== Step 5.1: Extracting reviews from phone into separate review collection ======"
node migrateReviews.js

echo "====== Step 5: Replace image fields with ObjectId from photo.files ======"
mongosh "$MONGO_URI/$DB_NAME" --quiet --eval '
  var photoMap = {};
  db.getCollection("photo.files").find({}, { filename: 1 }).forEach(function(doc) {
    var parts = doc.filename.split("/");
    var imgName = parts[parts.length - 1];
    photoMap[imgName] = doc._id;
  });

  function recursiveUpdate(doc, coll, prefix) {
    Object.keys(doc).forEach(function(key) {
      var fullPath = prefix ? prefix + "." + key : key;
      var value = doc[key];
      if (key === "image" && typeof value === "string") {
        var mappedId = photoMap[value];
        if (mappedId) {
          var setObj = {};
          setObj[fullPath] = mappedId;
          coll.updateOne({ _id: doc._id }, { $set: setObj });
        }
      } else if (value && typeof value === "object") {
        if (Array.isArray(value)) {
          value.forEach(function(item, idx) {
            if (item && typeof item === "object") {
              recursiveUpdate(item, coll, fullPath + "." + idx);
            }
          });
        } else {
          recursiveUpdate(value, coll, fullPath);
        }
      }
    });
  }

  db.getCollectionNames().forEach(function(collName) {
    if (collName === "photo.files" || collName === "photo.chunks" || collName === "photo") return;
    var coll = db.getCollection(collName);
    coll.find({}).forEach(function(doc) {
      recursiveUpdate(doc, coll, "");
    });
  });

  print("All image fields have been replaced with ObjectId references.");
'

echo "====== Step 6: Convert seller fields in phone collection to ObjectId ======"
mongosh "$MONGO_URI/$DB_NAME" <<EOF
db.phone.find({ seller: { \$type: "string" } }).forEach(function(doc) {
  try {
    db.phone.updateOne(
      { _id: doc._id },
      { \$set: { seller: new ObjectId(doc.seller) } }
    );
    print("✅ Updated seller for:", doc._id);
  } catch (e) {
    print("❌ Error in seller:", doc._id, "→", e);
  }
});
EOF

echo "====== Step 7: Convert reviewer fields in review collection to ObjectId ======"
mongosh "$MONGO_URI/$DB_NAME" <<EOF
db.review.find({ reviewer: { \$type: "string" } }).forEach(function(doc) {
  try {
    db.review.updateOne(
      { _id: doc._id },
      { \$set: { reviewer: new ObjectId(doc.reviewer) } }
    );
    print("✅ Updated reviewer for:", doc._id);
  } catch (e) {
    print("❌ Error in reviewer:", doc._id, "→", e);
  }
});
EOF

echo "====== All steps completed successfully. ======"
