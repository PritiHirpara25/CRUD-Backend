import type { Request, Response } from "express";
import userModel from "../models/user.model.js";
import crypto from "crypto";
import jwt from 'jsonwebtoken';
import config from "../config/config.js";

async function register(req: Request, res: Response) {

    const { username, email, password } = req.body;

    const isAlreadyRegistered = await userModel.findOne({
        $or: [
            { username },
            { email },
        ]
    })

    if (isAlreadyRegistered) {
        res.status(409).json({
            message: "Username or email already exists"
        })
    }

    const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");

    const user = await userModel.create({
        username,
        email,
        password: hashedPassword
    })

    const token = jwt.sign({
        id: user._id
    }, config.JWT_TOKEN,
        {
            expiresIn: "1d"
        })

    res.status(201).json({
        message: "User registered successfully!",
        user: {
            username: user.username,
            email: user.email
        },
        token
    })

}

export { register }