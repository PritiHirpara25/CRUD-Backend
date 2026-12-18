import { Router } from "express";
import * as userController from '../controller/user.controller.js';
import isAuthenticated from "../middleware/auth.middleware.js";
import { uploadErrorMiddleware } from "../middleware/uploadError.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import { createUserValidation, updateUserValidation } from "../validators/user.validator.js";

const userRouter = Router();

userRouter.use(isAuthenticated);

/**
 * GET /api/users
 */

userRouter.get("/users", userController.getAllUsers);

/**
 * POST /api/user
 */

userRouter.post(
    "/users",
    uploadErrorMiddleware,
    createUserValidation,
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
    uploadErrorMiddleware,
    updateUserValidation,
    validate,
    userController.updateUser);

/**
 * DELETE /api/users/:id
 */

userRouter.delete("/users/:id", userController.deleteUser);

export default userRouter;