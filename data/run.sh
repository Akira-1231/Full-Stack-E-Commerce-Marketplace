#!/usr/bin/env bash
set -euo pipefail

# === 1. Run backend scripts ===
echo "→ Running encryption and image‐update scripts in ../BackEnd/scripts"
cd ../BackEnd/scripts
node encryptUsers.js
node updateImages.js

# === 2. Run data‐folder migrations ===
echo "→ Switching to data folder"
cd ../../data

# import_data.sh (run twice as in your original sequence)
echo "→ Executing import_data.sh (1st time)"
chmod +x import_data.sh
sudo bash import_data.sh

echo "→ Executing import_data.sh (2nd time)"
chmod +x import_data.sh
sudo bash import_data.sh

# convert reviewer field to ObjectId
echo "→ Converting reviewer to ObjectId"
chmod +x convert_reviewer_to_objectid.sh
sudo bash convert_reviewer_to_objectid.sh

# convert seller field to ObjectId
echo "→ Converting seller to ObjectId"
chmod +x convert_seller_to_objectid.sh
sudo bash convert_seller_to_objectid.sh

# full migration including reviews
echo "→ Running full_migration_with_reviews.sh"
chmod +x full_migration_with_reviews.sh
sudo bash full_migration_with_reviews.sh

# migrate photos
echo "→ Running migrate_photo.sh"
chmod +x migrate_photo.sh
sudo bash migrate_photo.sh

# migrate reviews
echo "→ Running migrate_review.sh"
chmod +x migrate_review.sh
sudo bash migrate_review.sh

# migrate users
echo "→ Running migrate_user.sh"
chmod +x migrate_user.sh
sudo bash migrate_user.sh

echo "✅ All scripts executed successfully."

#!/usr/bin/env bash
set -euo pipefail

echo "▶ Inserting admin user into oldphonedeals.user"

mongosh "mongodb://localhost:27017/oldphonedeals" --quiet <<'EOF'
db.user.insertOne({
  _id: ObjectId("6829efb40ba9909bb3fe4cce"),
  firstName: "Superman",
  lastName: "Admin",
  email: "admin@example.com",
  password: "$2b$10$IApHW0lxh7xcU6hqNvkC5uErHux1jn7QUf2.4wAp8VZ7wL199/uvW",
  isAdmin: true,
  active: true,
  isVerified: true,
  lastVerificationToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFkbWluQGV4YW1wbGUuY29tIiwiaWF0IjoxNzQ3NTc4ODA0LCJleHAiOjE3NDc1NzkxMDR9.DLE7VZArjTFaPbMgSdZXK32dljAmRo4NNFVsC_p4X2o",
  lastVerificationSentAt: ISODate("2025-05-18T14:33:24.493Z"),
  createdAt: ISODate("2025-05-18T14:33:24.494Z"),
  updatedAt: ISODate("2025-05-18T14:33:24.494Z"),
  __v: 0
});
EOF

echo "✅ Admin user inserted."

echo "→ Replacing profile index.vue file"
cp index.vue ../FrontEnd/src/views/profile/index.vue
echo "✅ index.vue replaced in FrontEnd/src/views/profile/"
