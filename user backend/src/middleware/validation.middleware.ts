import fs from "fs";
import type { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";

export const validate = (req: Request, res: Response, next: NextFunction) => {
    const result = validationResult(req);
    const uploadError = res.locals.uploadError as string | undefined;

    // No field errors and no upload error: continue to the controller
    if (result.isEmpty() && !uploadError) {
        return next();
    }

    const errors: Record<string, string> = {};

    // 1. Collect all field errors (first error per field)
    for (const err of result.array({ onlyFirstError: true })) {
        if (err.type === "field") {
            errors[err.path] = err.msg;
        }
    }

    // 2. Add the upload error (it replaces "No file uploaded")
    if (uploadError) {
        errors.profileImg = uploadError;
    }

    // 3. Remove the saved image, because the user will upload it again
    if (req.file) {
        fs.unlink(req.file.path, () => {});
    }

    return res.status(400).json({ errors });
};