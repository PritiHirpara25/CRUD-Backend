import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/config.js";

interface AuthJwtPayload extends JwtPayload {
    userId: string;
}

export default function isAuthenticated(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {
        const decoded = jwt.verify(token, config.JWT_SECRET) as AuthJwtPayload;

        if (!decoded.userId) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        req.user = {
            id: decoded.userId
        };

        return next();
    } catch {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}
