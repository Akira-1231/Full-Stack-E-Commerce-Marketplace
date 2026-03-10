const fs = require('fs');
const bcrypt = require('bcrypt');

const users = JSON.parse(fs.readFileSync('../../data/userlist.json'));
const hashedPassword = bcrypt.hashSync('StrongP@ssword123!', 10);

const updatedUsers = users.map(user => ({
    ...user,
    password: hashedPassword
}));

fs.writeFileSync('../../data/userlist_hashed.json', JSON.stringify(updatedUsers, null, 2));
console.log("All user passwords are encrypted and written to userlist_hashed.json");