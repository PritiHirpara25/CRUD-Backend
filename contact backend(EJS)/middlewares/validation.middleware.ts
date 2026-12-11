import type { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";

export const validate = (view: "add-contact" | "update-contact") => {
    return (req: Request, res: Response, next: NextFunction) => {

        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            if (view === "update-contact") {
                return res.status(400).render("update-contact", {
                    errors: errors.mapped(),
                    contact: { _id: req.params.id, ...req.body }
                })
            }
            return res.status(400).render("add-contact", {
                errors: errors.mapped(),
                data: req.body
            })
        }

        next();
    }
}