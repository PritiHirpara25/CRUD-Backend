import { body } from "express-validator";
import userModel from "../models/users.model.js";

const commonUserValidation = [
    body('name')
        .notEmpty().withMessage("Name is required")
        .isLength({ min: 3 }).withMessage("Name must be atleast 3 charactor long")
        .trim()
        .isAlpha('en-US', { ignore: " " }).withMessage("Name must contain only letters"),
    body('email')
        .notEmpty().withMessage("Email is required.")
        .isEmail().withMessage("Please provide a valid email id")
        .normalizeEmail()
        .custom(async (email, { req }) => {
            const existingUser = await userModel.findOne({
                email,
                _id: { $ne: req?.params?.id },
                createdBy: req.session.user.id
            });

            if (existingUser) {
                throw new Error("Email already exists");
            }

            return true;
        }),
    body('phone')
        .optional({ checkFalsy: true })
        .isLength({ min: 10, max: 15 }).withMessage("Phone must be between 10 to 15 numbers")
        .isNumeric().withMessage("Phone must be numeric")
        .trim(),
    body('role')
        .notEmpty().withMessage("Role is required")
        .isIn(["admin", "viewer", "editor"])
        .withMessage("Role must be admin, viewer or editor"),
];

export const createUserValidation = [
    ...commonUserValidation,
    body('profileImg')
        .custom((_value, { req }) => {
            if (!req.file) {
                throw new Error("Profile image is required");
            }
            return true;
        })
];

export const updateUserValidation = [
    ...commonUserValidation
];