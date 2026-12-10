import express from "express";
import { registerUser, getUserProfile, verifyEmail, forgotPassword, resetPassword, loginUser } from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

const authRouter = express.Router();

authRouter.post("/register", registerUser );
authRouter.post("/login", loginUser );

authRouter.get("/me", protect, getUserProfile );
authRouter.post("/verify-email", verifyEmail);

authRouter.post("/forgot-password", forgotPassword);
authRouter.post("/reset-password/:token", resetPassword);

export default authRouter;