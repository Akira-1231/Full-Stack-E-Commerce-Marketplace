#!/usr/bin/env bash

MONGO_HOST="127.0.0.1"
MONGO_PORT="27017"
DB_NAME="oldphonedeals"   
COLLECTION="user"              

# 执行 rename 操作
mongosh --host "$MONGO_HOST" --port "$MONGO_PORT" "$DB_NAME" --eval "
  print('>> Renaming firstname → firstName, lastname → lastName in ${COLLECTION}');
  db.getCollection('${COLLECTION}').updateMany(
    {},
    { \$rename: { 'firstname': 'firstName', 'lastname': 'lastName' } }
  );
  print('>> Done.');
"