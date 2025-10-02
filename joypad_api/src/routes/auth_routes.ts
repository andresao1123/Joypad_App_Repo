import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { login, registerUser, verifyEmail } from "../controllers/auth_controller";

export const authRoutes = Router();

authRoutes.post("/register",authenticateToken,registerUser);
authRoutes.post("/login",authenticateToken,login)
authRoutes.get("/verify-email",verifyEmail)