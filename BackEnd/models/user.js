const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstName:{type: String, required: true},
    lastName:{type: String, required: true},
    email:{type: String, required:true, unique: true},
    password: { type: String, required: true, select: false },
    isAdmin:{type: Boolean, default: false},
    active:{type: Boolean, default: true},
    isVerified: { type: Boolean, default: false },
    lastVerificationToken: { type: String, default: null },
    lastVerificationSentAt: { type: Date, default: null },
    lastLogin: { type: Date }
},{timestamps: true});

module.exports = mongoose.model('User',userSchema, 'user');