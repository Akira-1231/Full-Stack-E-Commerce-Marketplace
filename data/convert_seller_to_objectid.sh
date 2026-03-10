#!/bin/bash

# === MongoDB configuration ===
MONGO_URI="mongodb://localhost:27017"
DB_NAME="oldphonedeals"

# === Convert reviewer field from string to ObjectId ===
echo "Converting seller fields in phone collection to ObjectId..."

mongosh "$MONGO_URI/$DB_NAME" <<EOF
db.phone.find({ seller: { $type: "string" } }).forEach(function(doc) {
  try {
    db.phone.updateOne(
      { _id: doc._id },
      { $set: { seller: new ObjectId(doc.seller) } }
    );
    print("✅ Updated:", doc._id);
  } catch (e) {
    print("❌ Error in:", doc._id, "→", e);
  }
});
EOF