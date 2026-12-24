import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import type { Profile } from "passport";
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

        if (!user || !user.password) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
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

export async function googleCallback(req: Request, res: Response) {
    try {
        const profile = req.user as Profile & { emailVerified: boolean };

        // case 1: find a user with google Id 
        let loggedInUser = await AuthUser.findOne({ googleId: profile.id });

        if (!loggedInUser) {

            // case 2: if user not find with googleId (means user registerd with email,password) then find with email
            const email = profile?.emails?.[0]?.value;
            const isVerifiedEmail = profile?.emailVerified;

            // if email not found from google
            if (!email) {
                return res.redirect(
                    `${config.CLIENT_URL}/login?error=email_not_found`
                );
            }

            if (!isVerifiedEmail) {
                return res.redirect(
                    `${config.CLIENT_URL}/login?error=email_not_verified`
                );
            }

            // find existing user with email
            const existingUser = await AuthUser.findOne({ email });

            if (existingUser) {
                existingUser.googleId = profile.id;
                loggedInUser = await existingUser.save();
            } else {
                // create a new user
                const newUser = new AuthUser({
                    email: email,
                    username: profile?.displayName,
                    googleId: profile.id
                })
                loggedInUser = await newUser.save();
            }
        }

        //  Generate temporary ticket
        const ticket = jwt.sign(
            { sub: loggedInUser._id.toString() },
            config.OAUTH_TICKET_SECRET,
            { expiresIn: "60s" }
        );

        res.cookie("oauth_ticket", ticket, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            path: "/api/auth",
            maxAge: 60 * 1000,
        })

        return res.redirect(`${config.CLIENT_URL}/auth/callback`);

    } catch (error) {
        console.log("Google login failed", error);
        return res.redirect(`${config.CLIENT_URL}/login?error=google`);
    }
}


// Exchange temporary ticket for actual JWT
export async function googleExchange(req: Request, res: Response) {
    try {
        const ticket = req.cookies?.oauth_ticket;

        // Check ticket
        if (!ticket) {
            return res.status(401).json({
                message: "OAuth ticket not found"
            });
        }

        // Verify temporary ticket
        const decoded = jwt.verify(
            ticket,
            config.OAUTH_TICKET_SECRET
        ) as JwtPayload;

        // Get user ID from ticket
        const userId = decoded.sub;

        if (!userId) {
            return res.status(401).json({
                message: "Invalid OAuth ticket"
            });
        }

        // Find user
        const user = await AuthUser.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Generate actual JWT
        const token = jwt.sign(
            { userId: user._id },
            config.JWT_SECRET,
            { expiresIn: "1d" }
        );

        // Clear temporary ticket cookie
        res.clearCookie("oauth_ticket", {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            path: "/api/auth"
        });

        return res.status(200).json({
            message: "Google login successful",
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.log("Google exchange failed:", error);

        res.clearCookie("oauth_ticket", {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            path: "/api/auth"
        });

        return res.status(401).json({
            message: "Invalid or expired OAuth ticket"
        });
    }
}