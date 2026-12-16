import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import authUserModel from "../models/auth.model.js";
import getErrorMessage from "../utilities/common.js";

export async function register(req: Request, res: Response) {

    try {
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

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await authUserModel.create({
            username,
            email,
            password: hashedPassword
        });

        req.session.regenerate((err) => {
            if (err) {
                return res.status(500).json({
                    message: "Session creation failed"
                })
            }

            req.session.user = {
                id: user._id.toString(),
                username: user.username,
                email: user.email
            }

            req.session.save((err) => {
                if (err) {
                    return res.status(500).json({
                        message: "Session saving failed"
                    })
                }

                return res.status(200).json({
                    message: "User registered successfully!"
                })
            })
        })

    } catch (error) {
        return res.status(500).json({
            message: getErrorMessage(error)
        });
    }

}

export async function login(req: Request, res: Response) {

    try {

        const { identifier, password } = req.body;

        const user = await authUserModel.findOne({
            $or: [
                { username: identifier }, { email: identifier }
            ]
        });

        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ message: "Invalid password" });
        }

        req.session.regenerate((err) => {
            if (err) {
                return res.status(500).json({
                    message: "Session creation failed"
                })
            }

            req.session.user = {
                id: user._id.toString(),
                username: user.username,
                email: user.email
            }

            req.session.save((err) => {
                if (err) {
                    return res.status(500).json({
                        message: "Session saving failed"
                    })
                }

                return res.status(200).json({
                    message: "Login Successfully!"
                })
            })
        })

    } catch (error) {
        return res.status(500).json({
            message: getErrorMessage(error)
        });
    }
}

export async function getMe(req: Request, res: Response) {
    try {

        if (!req.session.user) {
            return res.status(401).json({
                message: "Unauthorized"
            })
        }

        return res.status(200).json({
            user: req.session.user
        })

    } catch (error) {
        return res.status(500).json({
            message: getErrorMessage(error)
        });
    }
}

export async function logOut(req: Request, res: Response) {
    try {

        req.session.destroy((err) => {
            if(err){
                return res.status(500).json({
                    message:"Logout failed"
                })
            }

            res.clearCookie("connect.sid");

            return res.status(200).json({
                message: "Logout successfuly!"
            })
        })

    } catch (error) {
        return res.status(500).json({
            message: getErrorMessage(error)
        });
    }
}

