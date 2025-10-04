import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { completeUserProfile, getImageUrl, updateProfile } from "../controllers/user_controller";
import { upload } from "../middleware/multer_middleware";

export const userRoutes = Router();


userRoutes.put("/complete-profile",authenticateToken,upload.single("profile_picture"),completeUserProfile); 
userRoutes.put("/update-profile",authenticateToken,upload.single("profile_picture"),updateProfile); 
userRoutes.post("/refresh-profile-picture",authenticateToken,getImageUrl);