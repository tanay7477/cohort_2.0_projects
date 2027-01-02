import userModel from "../models/user.model.js";
import jwt from 'jsonwebtoken'
import { config } from "../config/config.js";

async function sendTokenResponse(user, res, message) {
    const token = jwt.sign(
        { id: user._id },
        config.JWT_SECRET,
        { expiresIn: "5d" }
    );

    res.cookie("TOken", token)

    res.status(200).json({
        message,
        success: true,
        user: {
            id: user._id,
            email: user.email,
            fullname: user.fullname,
            contact: user.contact,
            role: user.role
        }
    })
}

export const register = async (req, res) => {
    const { email, contact, password, fullname } = req.body
    try {
        const existingUser = await userModel.findOne({
            $or: [{ email }, { contact }]
        })

        if (existingUser) {
            return res.status(400).json({ message: "user already exists" })
        }
        const user = await userModel.create({
            email,
            contact,
            password,
            fullname,
        })
        sendTokenResponse(user, res, "user registered successfully")

        return res.status(201).json({ message: "user created successfully", user })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "server error" })
    }
}

