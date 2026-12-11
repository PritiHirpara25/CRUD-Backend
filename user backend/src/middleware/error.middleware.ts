import type { NextFunction, Request, Response } from "express"
import multer from "multer"

export const errorMiddlware = (err: any, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {

        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                message: "Image is too large Please upload image less than 3 MB"
            })
        }

        return res.status(400).json({
            message: err.message
        })

    }

    if (err instanceof Error) {
        return res.status(400).json({
            message: err.message
        })
    }

    console.log(err);

    return res.status(500).json({
        message:"Internal Server Error"
    });
}