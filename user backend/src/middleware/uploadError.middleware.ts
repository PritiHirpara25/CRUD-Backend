import type { NextFunction, Request, Response } from "express";
import multer from "multer";

export const uploadErrorMiddleware = (
    err: unknown,
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            errors: {
                [err.field || "profileImg"]: err.code === "LIMIT_FILE_SIZE"
                    ? "Image must be less than 3 MB"
                    : err.message
            }
        });
    }

    if (err instanceof Error && err.message === "Only JPG and PNG images are allowed") {
        return res.status(400).json({
            errors: {
                profileImg: err.message
            }
        });
    }

    return next(err);
};
