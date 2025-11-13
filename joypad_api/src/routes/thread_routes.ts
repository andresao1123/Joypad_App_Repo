import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { getAllCategoryThreads, createThread, editThread, getThread, deleteThread } from "../controllers/threads_controller";

export const threadRoutes = Router();

threadRoutes.get("/get-category-threads",authenticateToken,getAllCategoryThreads);
threadRoutes.post("/create-thread",authenticateToken,createThread);
threadRoutes.put("/edit-thread",authenticateToken,editThread);
threadRoutes.get("/get-thread",authenticateToken,getThread);
threadRoutes.delete("/delete-thread",authenticateToken,deleteThread);

