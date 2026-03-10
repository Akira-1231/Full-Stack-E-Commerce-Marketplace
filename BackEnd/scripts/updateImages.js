const fs = require('fs');

const brandImageMap = {
    "Samsung": "Samsung.jpeg",
    "Apple": "Apple.jpeg",
    "HTC": "HTC.jpeg",
    "Huawei": "Huawei.jpeg",
    "Nokia": "Nokia.jpeg",
    "LG": "LG.jpeg",
    "Motorola": "Motorola.jpeg",
    "Sony": "Sony.jpeg",
    "BlackBerry": "BlackBerry.jpeg"
};

const listings = JSON.parse(fs.readFileSync('../../data/phonelisting.json'));
listings.forEach(phone => {
    const imageFile = brandImageMap[phone.brand];
    phone.image = `${imageFile}`;
});

fs.writeFileSync('../../data/phonelisting_updated.json', JSON.stringify(listings, null, 2));
console.log("All phone images are replaced and written to phonelisting_updated.json");