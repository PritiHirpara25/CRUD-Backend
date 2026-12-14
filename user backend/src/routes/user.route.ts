import { Router } from "express";
import * as userController from '../controller/user.controller.js';
import upload from "../config/multer.js";
import { userValidation } from "../validators/user.validator.js";
import { validate } from "../middleware/validation.middleware.js";
import { uploadErrorMiddleware } from "../middleware/uploadError.middleware.js";

const userRouter = Router();

/**
 * GET /api/users
 */

userRouter.get("/users", userController.getAllUsers);

/**
 * POST /api/user
 */

userRouter.post(
    "/users",
    upload.single("profileImg"),
    uploadErrorMiddleware,
    userValidation,
    validate,
    userController.createUser);

/**
 * GET /api/users/:id
 */

userRouter.get("/users/:id", userController.getUserById);

/**
 * PUT /api/users/:id
 */

userRouter.put(
    "/users/:id",
    upload.single("profileImg"),
    uploadErrorMiddleware,
    userController.updateUser);

/**
 * DELETE /api/users/:id
 */

userRouter.delete("/users/:id", userController.deleteUser);

export default userRouter;