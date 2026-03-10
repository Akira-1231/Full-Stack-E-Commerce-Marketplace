// fix_seller_type.js
const fs = require('fs');
const { ObjectId } = require('mongodb');

const phones = JSON.parse(fs.readFileSync('phonelisting_updated.json', 'utf-8'));

const fixed = phones.map(phone => ({
    ...phone,
    seller: { $oid: phone.seller }
}));

fs.writeFileSync('phonelisting_fixed.json', JSON.stringify(fixed, null, 2));
console.log('Generated phonelisting_fixed.json');
