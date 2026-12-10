import { body } from "express-validator";

const disallowAdmin = (fieldLabel: string) => (value: string) => {
    if (typeof value === "string" && value.toLowerCase() === "admin") {
        throw new Error(`${fieldLabel} "${value}" is not allowed.`);
    }
    return true;
};

export const registerValidation = [
    body('first_name')
        .notEmpty().withMessage("FirstName is required.")
        .isLength({ min: 3 }).withMessage("FirstName must be atleast 3 charactor long")
        .trim()
        .isAlpha().withMessage("FirstName must contain only letters")
        .custom(disallowAdmin("FirstName")),
    body('last_name')
        .notEmpty().withMessage("LastName is required.")
        .isLength({ min: 3 }).withMessage("LastName must be atleast 3 charactor long")
        .trim()
        .isAlpha().withMessage("LastName must contain only letters")
        .custom(disallowAdmin("LastName")),
    body('email')
        .notEmpty().withMessage("Email is required.").bail()
        .isEmail().withMessage("Please provide a valid email id").bail()
        .normalizeEmail(),
    body('phone')
        .notEmpty().withMessage("Phone is required.")
        .isLength({ min: 10, max: 15 }).withMessage("Phone must be between 10 to 15 numbers")
        .isNumeric().withMessage("Phone must be numeric")
        .trim(),
    body('address'),
]