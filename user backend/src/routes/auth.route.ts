import { Router } from "express";
import * as authController from '../controller/auth.controller.js';
import isAuthenticated from "../middleware/auth.middleware.js";
import passport from '../config/passport.js'
import config from "../config/config.js";

const authRouter = Router();

authRouter.post("/register", authController.register)
authRouter.post("/login", authController.login);
authRouter.get("/me", isAuthenticated, authController.getMe);
authRouter.get("/logout", authController.logOut);

authRouter.get(
    "/google",
    passport.authenticate(
        "google",
        {
            scope: ["profile", "email"]
        }),
)

authRouter.get("/google/callback",
    passport.authenticate(
        "google",
        {
            session: false,
            failureRedirect: `${config.CLIENT_URL}/login?error=google_auth_failed`
        }
    ),
    authController.googleCallback
)

// Exchange temporary ticket for JWT
authRouter.post("/google/exchange", authController.googleExchange);


export default authRouter;