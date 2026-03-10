const User = require('../models/user');
const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const axios = require("axios");
const { generateVerificationToken, verifyToken } = require("../utils/tokenHelper");
const { isInCooldown } = require("../utils/cooldownHelper");
const generateToken = require('../utils/generateToken');
const {now} = require("mongoose");
const Resend = require("resend").Resend;
require("dotenv").config();

const resend = new Resend(process.env.RESEND_API_KEY);
const jwt = require("jsonwebtoken");

async function sendVerificationEmail(email, token, firstName) {
    const verificationLink = `${process.env.BASE_URL}/users/verify?token=${encodeURIComponent(token)}`;

    try {
        const response = await resend.emails.send({
            from: "Old Phone Deals <noreply@resend.dev>",
            to: email,
            subject: "Email Verification",
            html: `
                <h1>Email Verification</h1>
                <p>Hi ${firstName},</p>
                <p>Click the link below to verify your email. This link will expire in 24 hours:</p>
                <a href="${verificationLink}">Verify Email</a>
            `
        });
    } catch (error) {
        console.error("Error sending email:", error.response ? error.response.data : error.message);
        throw new Error("Failed to send verification email");
    }
}

const registerUser = async (req,res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({errors:errors.array()});
    }
    try {
        const firstName = req.body.firstName;
        const lastName = req.body.lastName;
        const email = req.body.email;
        const password = req.body.password;

        const existingUser = await User.findOne({ email: email });

        if (existingUser) {
            if (existingUser.isVerified) {
                return res.status(200).json({
                    message: 'Email has been registered and verified. Please login using this email.'
                });
            } else {
                const cooldownMinutes = 1;

                if (isInCooldown(existingUser.lastVerificationSentAt, cooldownMinutes)) {
                    return res.status(429).json({
                        message: `Please wait ${cooldownMinutes} minutes before requesting again.`
                    });
                }

                const newToken = generateVerificationToken(email);
                existingUser.lastVerificationToken = newToken;
                existingUser.lastVerificationSentAt = new Date();

                await existingUser.save();

                try {
                    await sendVerificationEmail(email, newToken, existingUser.firstName);
                    return res.status(200).json({
                        message: "Email is already registered but not verified. A new verification link has been sent.",
                        userEmail: email
                    });
                } catch (emailError) {
                    return res.status(500).json({ message: "Failed to resend verification email." });
                }
            }
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const verificationToken = generateVerificationToken(email);

        const newUser = new User({
            firstName,
            lastName,
            email,
            password:hashedPassword,
            lastVerificationToken: verificationToken,
            lastVerificationSentAt: new Date()
        })

        await newUser.save();

        try {
            await sendVerificationEmail(email, verificationToken, firstName);
            res.status(201).json({
                message: "Register successful! Please check your email to verify your account.",
                userEmail: email
            });
        } catch (emailError) {
            await newUser.delete();
            return res.status(500).json({ message: "Failed to send verification email. Please try again." });
        }

        // res.status(201).json({
        //     message:'Register successfully!',
        //     useremail:email
        // });


    }catch(err){
        console.error('register error',err);
        res.status(500).json({message:'Register Error!'});
    }
}

const verifyEmail = async(req, res) => {
    try {
        const {token} = req.query;

        if (!token || token.trim() === "") {
            return res.status(400).send("Invalid token");
        }

        const result = verifyToken(token);

        if (result.expired) {
            let fallbackEmail = "";
            try {
                fallbackEmail = jwt.decode(token)?.email || "";
                return res.render('resend-verification', {
                    email: fallbackEmail,
                    backendUrl: (process.env.BASE_URL || 'http://localhost:3000') + "/users/resend-verification",
                    frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:9528') + '/#/login'
                })
            } catch (e) {
                console.warn("JWT decode failed:", e.message);
            }
        }

        if (result.invalid || !result.email) {
            return res.status(400).send("Invalid verification link");
        }

        const user = await User.findOne({lastVerificationToken: token});
        if (!user) {
            return res.status(400).render("user-not-found", {
                frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:9528') + '/#/login'
            });
        }

        if (user.isVerified) {
            return res.status(400).render("email-verified", {
                frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:9528') + '/#/login'
            });
        }

        if (user.lastVerificationToken !== token) {
            return res.status(400).send("This verification link has expired. Please request a new one.");
        }

        user.isVerified = true;
        user.verificationToken = null;
        await user.save();

        return res.render('verification-success', {
            frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:9528') + '/#/login'
          })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Server error" });
    }
}

const resendVerificationEmail = async (req, res) => {
    const email = req.method === "GET" ? req.query.email : req.body.email;

    if (!email || email.trim() === "") {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.isVerified) {
            return res.status(400).render('email-isverified', {
                email,
                message: "This email is already verified. Please login.",
                frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:9528') + '/#/login'
            });
        }

        // const cooldownMinutes = 3;
        //
        // if (isInCooldown(user.lastVerificationSentAt, cooldownMinutes)) {
        //     return res.render('wait-message', {
        //         frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:9528') + '/#/login',
        //         cooldownMinutes
        //     });
        // }

        const newToken = generateVerificationToken(email);
        user.lastVerificationToken = newToken;
        user.lastVerificationSentAt = new Date();
        await user.save();

        await sendVerificationEmail(user.email, newToken, user.firstName);

        return res.render("resend-success", { email ,  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:9528'});
    } catch (err) {
        console.error("Resend error:", err);
        res.status(500).json({ message: "Failed to resend verification email" });
    }
};

const loginUser = async(req,res)=>{
    const errors = validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({errors:errors.array()});
        }
    try{
        const email = req.body.email;
        const password = req.body.password;
        const user = await User.findOne({ email }).select('+password');
        if(!user){
            return res.status(400).json({message:'User does not exist!'});

        }

        if (!user.isVerified) {
            return res.status(403).json({
                message: "Email not verified. Please verify your email before logging in."
            });
        }

        const isPasswordMatch = await bcrypt.compare(password,user.password);
        if(!isPasswordMatch){
            return res.status(400).json({message:'Password does not match!'});
        }

        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user._id);

        res.json({
            message:'Login Successfully!',
            token:token,
            user:{
                id:user._id,
                firstName:user.firstName,
                lastName:user.lastName,
                email:user.email,
                isAdmin:user.isAdmin

            }
        });
    }catch(err){
        console.error('Login Error',err);
        res.status(500).json({message:'Login Error'});
    }
};

const updateUserProfile = async (req, res) => {
    const { firstName, lastName, email, password } = req.body;

    try {
        const userId = req.user.userId;
        const user = await User.findById(userId).select('+password');
        if (!user) return res.status(404).json({ message: 'User not found.' });

        if (!password || !(await bcrypt.compare(password, user.password))) {
            return res.status(403).json({ message: 'Password incorrect.' });
        }

        user.firstName = firstName || user.firstName;
        user.lastName = lastName || user.lastName;
        user.email = email || user.email;

        await user.save();
        res.json({ message: 'Profile updated successfully.' });
    } catch (err) {
        console.error('[updateUserProfile error]', err.message);
        res.status(500).json({ message: 'Server error.', error: err.message });
    }
};

async function sendPasswordChangedEmail(email, firstName) {
    try {
        await resend.emails.send({
            from: "Old Phone Deals <noreply@resend.dev>",
            to: email,
            subject: "Password Changed Successfully",
            html: `
                <h1>Password Changed</h1>
                <p>Hi ${firstName},</p>
                <p>Your password was successfully updated. If this wasn’t you, please reset your password immediately or contact support.</p>
            `
        });
    } catch (error) {
        console.error("Failed to send password change email:", error.response ? error.response.data : error.message);
    }
}

const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    try {
        const userId = req.user.userId;
        const user = await User.findById(userId).select('+password');
        if (!user) return res.status(404).json({ message: 'User not found.' });

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(403).json({ message: 'Current password incorrect.' });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        // Send email notification
        await sendPasswordChangedEmail(user.email, user.firstName);

        res.json({ message: 'Password updated successfully.' });
    } catch (err) {
        res.status(500).json({ message: 'Server error.', error: err.message });
    }
};

// Request Reset Password
const requestPasswordReset = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required." });
    }

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "No account with this email." });
        }

        const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: "15m" });
        const resetLink = `${process.env.BASE_URL}/users/reset-password?token=${encodeURIComponent(token)}`;

        // Send email via Resend
        await resend.emails.send({
            from: "YourApp <noreply@resend.dev>",
            to: user.email,
            subject: "Reset Your Password",
            html: `
        <h2>Reset Password</h2>
        <p>Hello ${user.firstName},</p>
        <p>Click the link below to reset your password. The link will expire in 15 minutes.</p>
        <a href="${resetLink}">Reset Password</a>
      `
        });

        res.json({ message: "Reset link has been sent to your email." });
    } catch (error) {
        console.error("Reset email error:", error);
        res.status(500).json({ message: "Failed to send reset email." });
    }
};

// Render Reset Password Page
const renderResetPasswordPage = async (req, res) => {
    const { token } = req.query;
    const result = verifyToken(token);

    if (result.expired || result.invalid || !result.email) {
        return res.status(400).send("Invalid or expired reset token");
    }

    res.render("reset-password", { token });
};

// Submit New Password
const handleResetPassword = async (req, res) => {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
        return res.status(400).json({ message: "Token and new password are required." });
    }

    const result = verifyToken(token);
    if (result.expired || result.invalid || !result.email) {
        return res.status(400).json({ message: "Invalid or expired reset token." });
    }

    try {
        const user = await User.findOne({ email: result.email });
        if (!user) return res.status(404).json({ message: "User not found." });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.render("reset-success");
    } catch (err) {
        console.error("Reset password error:", err);
        res.status(500).json({ message: "Server error." });
    }
};

const getProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId).select('firstName lastName email isAdmin');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: 'Failed to get user profile' });
    }
};

module.exports = {
    registerUser,
    verifyEmail,
    resendVerificationEmail,
    loginUser,
    updateUserProfile,
    changePassword,
    requestPasswordReset,
    renderResetPasswordPage,
    handleResetPassword,
    getProfile
};