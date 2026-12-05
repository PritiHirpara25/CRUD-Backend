import crypto from "crypto";
import type { Request, Response } from "express";
import jwt from 'jsonwebtoken';
import config from "../config/config.js";
import authUserModel from "../models/auth.model.js";

async function register(req: Request, res: Response) {

    const { username, email, password } = req.body;

    const isAlreadyRegistered = await authUserModel.findOne({
        $or: [
            { username },
            { email },
        ]
    })

    if (isAlreadyRegistered) {
        return res.status(409).json({
            message: "Username or email already exists"
        })
    }

    const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");

    const user = await authUserModel.create({
        username,
        email,
        password: hashedPassword
    });

    const token = jwt.sign({
        id: user._id
    }, config.JWT_SECRET,
        {
            expiresIn: "1d"
        })

    res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 24 * 60 * 60 * 1000
    });

    res.status(201).json({
        message: "User registered successfully!",
        user
    })

}

async function login(req: Request, res: Response) {

    const { identifier, password } = req.body;

    const user = await authUserModel.findOne({
        $or: [
            { username: identifier }, { email: identifier }
        ]
    });

    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" })
    }

    const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");;

    if (user.password !== hashedPassword) {
        return res.status(401).json({ message: "Invalid credentials" })
    }

    const token = jwt.sign({
        id: user._id
    }, config.JWT_SECRET, { expiresIn: "1d" });

    res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 24 * 60 * 60 * 1000
    });

    res.status(200).json({
        message: "Login Successfully!",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

export { login, register };

