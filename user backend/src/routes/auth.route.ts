import { Router } from "express";
import * as authController from '../controller/auth.controller.js';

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
 * POST /api/auth/me
 */

authRouter.get("/me",authController.getMe);

/**
 * POST /api/auth/logout
 */

authRouter.get("/logout",authController.logOut);

export default authRouter;