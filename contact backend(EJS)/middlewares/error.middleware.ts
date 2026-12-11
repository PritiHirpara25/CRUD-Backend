import type { NextFunction, Request, Response } from "express"
import multer from "multer"

export const errorMiddlware = (err: any, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof multer.MulterError) {

        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).render("500", {
                message: "File size too large"
            })
        }

        return res.status(400).render("500", {
            message: err.message
        })
    }

    console.log(err);

    return res.status(500).render("500", {
        message: "Internal server error"
    });
}