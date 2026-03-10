const fs = require('fs');
const path = require('path');

const logOrderPlacement = (userEmail, orderId, total) => {
    const logDir = path.join(__dirname, '../logs');
    const logPath = path.join(logDir, 'order.log');

    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
    }

    const message = `[${new Date().toISOString()}] Order #${orderId} placed by ${userEmail}, total: $${total}\n`;
    fs.appendFile(logPath, message, (err) => {
        if (err) console.error('Failed to write order log:', err);
    });
};

module.exports = { logOrderPlacement };
