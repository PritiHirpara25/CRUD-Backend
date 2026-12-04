import { Router } from "express";
import * as userController from '../controller/user.controller.js';

const userRouter = Router();

/**
 * GET /api/users
 */

userRouter.get("/users", userController.getAllUsers);

/**
 * POST /api/users
 */

userRouter.post("/users", userController.createUser);

/**
 * GET /api/users/:id
 */

userRouter.get("/users/:id", userController.getUserById);

/**
 * PUT /api/users/:id
 */

userRouter.put("/users/:id", userController.updateUser);

/**
 * DELETE /api/users/:id
 */

userRouter.delete("/users/:id", userController.deleteUser);

export default userRouter;