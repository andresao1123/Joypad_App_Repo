import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { ChangePassword, login, registerUser, requestRecoverPassword, VerifyCode, verifyEmail } from "../controllers/auth_controller";

export const authRoutes = Router();

authRoutes.post("/register",authenticateToken,registerUser);
authRoutes.post("/login",authenticateToken,login)
authRoutes.get("/verify-email",verifyEmail)
authRoutes.post("/forgot-password",authenticateToken,requestRecoverPassword)
authRoutes.post("/verify-recover-password-code",authenticateToken,VerifyCode)
authRoutes.post("/change-password",authenticateToken,ChangePassword)