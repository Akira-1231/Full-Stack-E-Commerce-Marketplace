#!/bin/bash

# === MongoDB configuration ===
MONGO_URI="mongodb://localhost:27017"
DB_NAME="oldphonedeals"

# === Convert reviewer field from string to ObjectId ===
echo "Converting reviewer fields in review collection to ObjectId..."

mongosh "$MONGO_URI/$DB_NAME" <<EOF
db.review.find({ reviewer: { \$type: "string" } }).forEach(function(doc) {
  try {
    db.review.updateOne(
      { _id: doc._id },
      { \$set: { reviewer: new ObjectId(doc.reviewer) } }
    );
    print("✅ Updated reviewer for document:", doc._id);
  } catch (e) {
    print("❌ Failed to convert reviewer for document:", doc._id, "reason:", e);
  }
});
EOF