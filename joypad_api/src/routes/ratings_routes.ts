import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { getGameRatings, getUserRatings, submitGameRating,editGameRating,deleteGameRating } from "../controllers/ratings_controller";

export const ratingsRoutes = Router();

ratingsRoutes.get("/get-game-ratings",authenticateToken,getGameRatings);
ratingsRoutes.get("/get-user-game-ratings",authenticateToken,getUserRatings);
ratingsRoutes.post("/submit-game-rating",authenticateToken,submitGameRating);
ratingsRoutes.put("/edit-game-rating",authenticateToken,editGameRating);
ratingsRoutes.delete("/delete-game-rating",authenticateToken,deleteGameRating);