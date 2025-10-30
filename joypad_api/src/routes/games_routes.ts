import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { addUserFavoriteGame, getGameDetails, getStores, getUserFavoriteGames, removeUserFavoriteGame, searchOrFilterGames, useGamesApi } from "../controllers/games_controller";

export const gamesRoutes = Router();

gamesRoutes.get("/get_games",authenticateToken,useGamesApi)
gamesRoutes.get("/get_games_details",authenticateToken,getGameDetails)
gamesRoutes.get("/get_stores",authenticateToken,getStores)
gamesRoutes.post("/search",authenticateToken,searchOrFilterGames)
gamesRoutes.get("/get_favorite_games",authenticateToken,getUserFavoriteGames)
gamesRoutes.post("/add-favorite_game",authenticateToken,addUserFavoriteGame)
gamesRoutes.post("/remove-favorite_game",authenticateToken,removeUserFavoriteGame)