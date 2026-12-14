import type { NextFunction, Request, Response } from "express";

export const errorMiddleware = (
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
) => {
    if (err instanceof Error) {
        return res.status(400).json({
            message: err.message
        });
    }

    console.log(err);

    return res.status(500).json({
        message: "Internal Server Error"
    });
};