

MONGO_HOST="127.0.0.1"
MONGO_PORT="27017"
DB_NAME="oldphonedeals"   
COLLECTION="phone"       

mongosh --host "$MONGO_HOST" --port "$MONGO_PORT" <<EOF
use $DB_NAME;

db.getCollection("$COLLECTION").updateMany(
  {},
  { \$set: { "reviews.\$[r].hidden": false } },
  {
    arrayFilters: [ { "r.hidden": { \$exists: false } } ],
    multi: true
  }
);

print("✅ All reviews without a hidden field have been updated to hidden:false");
EOF