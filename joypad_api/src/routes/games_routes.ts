import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { getGameDetails, getStores, searchOrFilterGames, useGamesApi } from "../controllers/games_controller";

export const gamesRoutes = Router();

gamesRoutes.get("/get_games",authenticateToken,useGamesApi)
gamesRoutes.get("/get_games_details",authenticateToken,getGameDetails)
gamesRoutes.get("/get_stores",authenticateToken,getStores)
gamesRoutes.post("/search",authenticateToken,searchOrFilterGames)