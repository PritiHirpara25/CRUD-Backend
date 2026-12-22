import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import AuthUser from "../models/auth.model.js";
import { sendEmail } from "../services/email.service.js";

export async function register(req: Request, res: Response) {
    try {

        const { username, email, password } = req.body;

        // Check existing user
        const existingUser = await AuthUser.findOne({
            $or: [{ username }, { email }]
        })

        if (existingUser) {
            return res.status(409).json({ message: "Username or Email already exists" })
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const savedUser = new AuthUser({
            username,
            email,
            password: hashedPassword
        })

        const user = await savedUser.save();

        return res.status(201).json({
            message: "User created Successfully",
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            }
        })

    } catch (error: any) {
        console.error("Register Error:", error);
        return res.status(500).json({
            message: error.message
        })
    }
}

export async function login(req: Request, res: Response) {
    try {

        const { identifier, password } = req.body;

        const user = await AuthUser.findOne({
            $or: [
                { username: identifier },
                { email: identifier }
            ]
        });

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            })
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid credentials"
            })
        }

        const token = jwt.sign(
            { userId: user._id },
            config.JWT_SECRET,
            { expiresIn: "1d" }
        )

        try {
            await sendEmail(user.email, user.username);
        } catch (error) {
            console.log("Login email error: ", error);
        }

        return res.status(200).json({
            message: "User Login sucessfully ",
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            }
        })

    } catch (error: any) {
        console.error("Login Error:", error);
        return res.status(500).json({
            message: error.message
        })
    }
}

export async function getMe(req: Request, res: Response) {
    try {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const user = await AuthUser.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        return res.status(200).json({
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error: any) {
        console.error("GetMe Error:", error);
        return res.status(500).json({
            message: error.message
        });
    }
}

export async function logOut(_req: Request, res: Response) {
    return res.status(200).json({
        message: "Logout successfully!"
    });
}
