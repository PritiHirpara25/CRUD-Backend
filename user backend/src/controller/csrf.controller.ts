import { generateToken } from "../config/csrf.js"
import type { Request, Response } from "express";

export const getToken = (req: Request, res: Response) => {

    const token = generateToken(req);

    res.status(200).json({
        success: true,
        csrfToken: token
    })

}