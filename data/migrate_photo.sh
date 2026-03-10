#!/usr/bin/env bash

MONGO_URI="mongodb://localhost:27017"
DB_NAME="oldphonedeals"

mongosh "${MONGO_URI}/${DB_NAME}" --quiet --eval '
  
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
    if (collName === "photo.files" || collName === "photo.chunks" || collName === "photo") {
      return;
    }
    var coll = db.getCollection(collName);
    coll.find({}).forEach(function(doc) {
      recursiveUpdate(doc, coll, "");
    });
  });

  print("All image fields have been replaced with ObjectId references.");
'