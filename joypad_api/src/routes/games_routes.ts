import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { useGamesApi } from "../controllers/games_controller";

export const gamesRoutes = Router();

gamesRoutes.get("/get_games",authenticateToken,useGamesApi)