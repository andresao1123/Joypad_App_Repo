import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { getSettings, updateSettings } from "../controllers/settings_controller";

export const settingsRoutes = Router()

settingsRoutes.put("/update-settings",authenticateToken,updateSettings);
settingsRoutes.get("/get-settings",authenticateToken,getSettings)