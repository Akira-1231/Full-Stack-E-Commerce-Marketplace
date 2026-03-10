const jwt = require("jsonwebtoken");
require("dotenv").config();

function generateVerificationToken(email) {
    return jwt.sign(
        { email },
        process.env.JWT_SECRET,
        { expiresIn: "5min" }
    );
}

function verifyToken(token) {
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        return { email: decoded.email };
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return {expired: true};
        } else {
            return {invalid: true};
        }
    }
}

module.exports = { generateVerificationToken, verifyToken };
