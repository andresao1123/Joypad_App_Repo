import { Router } from "express";
import { getAllCategories } from "../controllers/categories_controller";
import { authenticateToken } from "../middleware/authMiddleware";

export const categoryRouter = Router();

categoryRouter.get("/get-categories",authenticateToken, getAllCategories);