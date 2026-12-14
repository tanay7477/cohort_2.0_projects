import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js";
import { sendEmail } from "../services/mail.service.js";

const BACKEND_URL = () => process.env.BACKEND_URL || "http://localhost:3000";
const CLIENT_URL = () => process.env.CLIENT_URL || "http://localhost:5173";

const cookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1000, // 1 din
};

const normalizeEmail = (email) =>
    typeof email === "string" ? email.trim().toLowerCase() : email;

function createVerifyToken(email) {
    return jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

async function sendVerificationEmail(user) {
    const token = createVerifyToken(user.email);
    const link = `${BACKEND_URL()}/api/auth/verify-email?token=${token}`;

    await sendEmail({
        to: user.email,
        subject: "Verify your email",
        html: `<p>Hello ${user.username},</p>
               <p>Please verify your email by clicking the link below. It is valid for 1 hour.</p>
               <a href="${link}">Verify email</a>
               <p>If you did not create this account, ignore this email.</p>`,
    });
}

export async function register(req, res) {
    try {
        const { username, password } = req.body;
        const email = normalizeEmail(req.body.email);

        if (!username || !email || !password) {
            return res.status(400).json({ message: "All fields are required", success: false });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters",
                success: false,
            });
        }

        const exists = await userModel.findOne({ $or: [{ email }, { username }] });
        if (exists) {
            return res.status(400).json({
                message: "User already exists with this email or username",
                success: false,
            });
        }

        const user = await userModel.create({ username, email, password });

        try {
            await sendVerificationEmail(user);
        } catch (mailError) {
            console.error("EMAIL SEND FAILED:", mailError);
            await userModel.findByIdAndDelete(user._id); // taaki dobara register kar sake
            return res.status(500).json({
                message: "Could not send verification email. Please try again.",
                success: false,
            });
        }

        res.status(201).json({
            message: "Registered. Check your email to verify your account.",
            success: true,
            user: { id: user._id, username: user.username, email: user.email },
        });
    } catch (error) {
        console.error("REGISTER ERROR:", error);
        res.status(500).json({ message: "Something went wrong", success: false });
    }
}

export async function verifyEmail(req, res) {
    try {
        const { token } = req.query;

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // FIX: user.save() ki jagah updateOne, taaki pre('save') hook
        // password ko dobara hash na kare
        const result = await userModel.updateOne(
            { email: decoded.email },
            { $set: { verified: true } }
        );

        if (result.matchedCount === 0) {
            return res.redirect(`${CLIENT_URL()}/login?verified=invalid`);
        }

        return res.redirect(`${CLIENT_URL()}/login?verified=true`);
    } catch (error) {
        // expired ya galat token
        return res.redirect(`${CLIENT_URL()}/login?verified=expired`);
    }
}

export async function resendVerification(req, res) {
    try {
        const email = normalizeEmail(req.body.email);
        const user = await userModel.findOne({ email });

        // hamesha same response, taaki koi email check na kar sake
        if (user && !user.verified) {
            await sendVerificationEmail(user);
        }

        res.status(200).json({
            message: "If this email is registered and unverified, a new link has been sent.",
            success: true,
        });
    } catch (error) {
        console.error("RESEND ERROR:", error);
        res.status(500).json({ message: "Could not send email. Try again.", success: false });
    }
}

export async function login(req, res) {
    try {
        const { password } = req.body;
        const email = normalizeEmail(req.body.email);

        // FIX: sirf email se dhundo. Pehle $or me undefined username
        // galat user match kara sakta tha
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required",
                success: false,
            });
        }

        const user = await userModel.findOne({ email });

        if (!user || !(await user.comparePassword(password))) {
            return res.status(400).json({
                message: "Invalid email or password",
                success: false,
            });
        }

        if (!user.verified) {
            return res.status(400).json({
                message: "Please verify your email before logging in",
                success: false,
            });
        }

        const token = jwt.sign(
            { id: user._id, username: user.username, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.cookie("token", token, cookieOptions);

        res.status(200).json({
            message: "Login successful",
            success: true,
            user: { id: user._id, username: user.username, email: user.email },
        });
    } catch (error) {
        console.error("LOGIN ERROR:", error);
        res.status(500).json({ message: "Something went wrong", success: false });
    }
}

export async function getMe(req, res) {
    try {
        const user = await userModel.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        res.status(200).json({
            message: "User details fetched successfully",
            success: true,
            user,
        });
    } catch (error) {
        console.error("GET ME ERROR:", error);
        res.status(500).json({ message: "Something went wrong", success: false });
    }
}

export async function logout(req, res) {
    res.clearCookie("token", { httpOnly: true, sameSite: "lax" });
    res.status(200).json({ message: "Logged out", success: true });
}