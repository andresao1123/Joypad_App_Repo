import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { checkTotpCode, createOtp, disableOtp, enableOtp, getSettings, updateSettings } from "../controllers/settings_controller";

export const settingsRoutes = Router()

settingsRoutes.put("/update-settings",authenticateToken,updateSettings);
settingsRoutes.get("/get-settings",authenticateToken,getSettings)
settingsRoutes.post("/create-otp",authenticateToken,createOtp);
settingsRoutes.post("/enable-otp",authenticateToken,enableOtp);
settingsRoutes.post("/disable-otp",authenticateToken,disableOtp);
settingsRoutes.post("/check-otp",authenticateToken,checkTotpCode);