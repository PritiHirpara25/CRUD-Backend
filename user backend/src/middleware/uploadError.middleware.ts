import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import upload from "../config/multer.js";

export const uploadErrorMiddleware = (req: Request, res: Response, next: NextFunction) => {
    upload.single("profileImg")(req, res, (err: unknown) => {
        // No upload error, continue normally
        if (!err) {
            return next();
        }

        // Multer error (for example file too large): save the message and continue
        if (err instanceof multer.MulterError) {
            res.locals.uploadError =
                err.code === "LIMIT_FILE_SIZE" ? "Image must be less than 3 MB" : err.message;
            return next();
        }

        // Wrong file type (from your fileFilter): save the message and continue
        if (err instanceof Error && err.message === "Only JPG and PNG images are allowed") {
            res.locals.uploadError = err.message;
            return next();
        }

        // Anything else is a real server error
        return next(err);
    });
};