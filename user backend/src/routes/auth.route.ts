import { Router } from "express";
import * as authController from '../controller/auth.controller.js';
import isAuthenticated from "../middleware/auth.middleware.js";

const authRouter = Router();


/**
 * POST /api/auth/register
 */

authRouter.post("/register", authController.register)

/**
 * POST /api/auth/login
 */

authRouter.post("/login",authController.login);

/**
 * GET /api/auth/me
 */

authRouter.get("/me", isAuthenticated, authController.getMe);

/**
 * GET /api/auth/logout
 */

authRouter.get("/logout",authController.logOut);

export default authRouter;