import { Router } from "express";
import {
    register,
    verifyEmail,
    resendVerification,
    login,
    getMe,
    logout,
} from "../controllers/auth.controllers.js";
import { registerValidator, loginValidator } from "../validator/auth.validator.js";
import { authUser } from "../middlewares/auth.middleware.js";

const authRouter = Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 * @body { username, email, password }
 */
authRouter.post("/register", registerValidator, register);

/**
 * @route POST /api/auth/login
 * @desc Login user and set JWT cookie
 * @access Public
 * @body { email, password }
 */
authRouter.post("/login", loginValidator, login);

/**
 * @route POST /api/auth/logout
 * @desc Clear the login cookie
 * @access Public
 */
authRouter.post("/logout", logout);

/**
 * @route GET /api/auth/get-me
 * @desc Get current logged in user's details
 * @access Private
 */
authRouter.get("/get-me", authUser, getMe);

/**
 * @route GET /api/auth/verify-email
 * @desc Verify user's email address and redirect to the login page
 * @access Public
 * @query { token }
 */
authRouter.get("/verify-email", verifyEmail);

/**
 * @route POST /api/auth/resend-verification
 * @desc Send a new verification link
 * @access Public
 * @body { email }
 */
authRouter.post("/resend-verification", resendVerification);

export default authRouter;