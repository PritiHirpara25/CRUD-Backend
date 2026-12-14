import type { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";

export const validate = (req: Request, res: Response, next: NextFunction) => {

    const errors = validationResult(req);

    if (errors.isEmpty()) {
        return next();
    }

    const message = errors.array({ onlyFirstError: true }).reduce((acc: any, err: any) => {
        acc[err.path] = err.msg;
        return acc;
    }, {});

    return res.status(400).json({
        errors: message
    })

}