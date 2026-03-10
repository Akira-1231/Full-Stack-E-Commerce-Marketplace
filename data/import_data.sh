#!/bin/bash

# === MongoDB configuration ===
MONGO_URI="mongodb://localhost:27017"
DB_NAME="oldphonedeals"

# === File paths ===
PHONE_JSON="phonelisting_updated.json"
USER_JSON="userlist_hashed.json"
IMAGE_DIR="phone_default_images"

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