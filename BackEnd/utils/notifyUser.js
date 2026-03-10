const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../logs');
const logPath = path.join(logDir, 'delivery.log');

const logDeliveryNotification = async (email, orderId) => {
    const logMessage = `[${new Date().toISOString()}] Order #${orderId} delivered to ${email}\n`;
    console.log(logMessage);

    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
    }

    fs.appendFile(logPath, logMessage, (err) => {
        if (err) {
            console.error('Failed to write delivery log:', err);
        }
    });
};

module.exports = { logDeliveryNotification };
