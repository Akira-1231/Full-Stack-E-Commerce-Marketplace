cd ../BackEnd/scripts
 node encryptUsers.js 
  node updateImages.js 
cd ../../data
chmod +X import_data.sh
sudo bash import_data.sh
chmod +X import_data.sh
sudo bash import_data.sh
chmod +X convert_reviewer_to_objectid.sh
sudo bash convert_reviewer_to_objectid.sh
chmod +X convert_seller_to_objectid.sh
sudo bash convert_seller_to_objectid.sh
chmod +X full_migration_with_reviews.sh
sudo bash full_migration_with_reviews.sh
chmod +X migrate_photo.sh
sudo bash migrate_photo.sh
chmod +X migrate_review.sh
sudo bash migrate_review.sh
chmod +X migrate_user.sh
sudo bash migrate_user.sh