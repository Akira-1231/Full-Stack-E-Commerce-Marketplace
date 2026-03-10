// scripts/renameFields.js
const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '../../data/userlist_hashed.json');
const raw = fs.readFileSync(filePath, 'utf-8');
const users = JSON.parse(raw);

const fixed = users.map(u => {
    // 复制一份，并把 firstname/lastname 重命名
    const { firstname, lastname, ...rest } = u;
    return {
        ...rest,
        firstName: firstname,
        lastName:  lastname
    };
});

fs.writeFileSync(
    path.resolve(__dirname, '../../data/userlist_fixed.json'),
    JSON.stringify(fixed, null, 2)
);
console.log('✅ 已将 firstname/lastname 重命名为 firstName/lastName');