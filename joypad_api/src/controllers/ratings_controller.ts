import { Request, Response } from "express";
import { GameRating } from "../models/game_rating";
import { User } from "../models/user";
import { Profile } from "../models/profile";

export const getGameRatings = async (req: Request, res: Response) => {
  try {
    const { gameId } = req.query as {
      gameId?: number;
    };

    if (typeof gameId !== "string") {
      return res.status(400).json({ error: "Invalid query parameters" });
    }

    if (!gameId) {
      return res.status(400).json({ error: "Missing userId or gameId" });
    }

    const ratings = await GameRating.findAll({
      where: { game_id: gameId },
      order: [["created_at", "DESC"]],
      include: [
        {
          model: User,
          as: "user",
          include: [
            {
              model: Profile,
              as: "profile",
            },
          ],
        },
      ],
    });
    res.status(200).json({
      success: true,
      data: ratings,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch ratings",
    });
  }
};

export const getUserRatings = async (req: Request, res: Response) => {
  try {
    const { userId } = req.query as {
      userId?: string;
    };
    if (typeof userId !== "string") {
      return res.status(400).json({ error: "Invalid query parameters" });
    }
    if (!userId) {
      return res.status(400).json({ error: "Missing userId" });
    }
    const ratings = await GameRating.findAll({ where: { user_id: userId } });
    res.status(200).json({
      success: true,
      data: ratings,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user's ratings",
    });
  }
};

export const submitGameRating = async (req: Request, res: Response) => {
  try {
    const { userId, gameId, rating, comment } = req.body;
    if (!userId || !gameId || (rating === undefined || rating ===0)) {
      return res
        .status(400)
        .json({ error: "userId, gameId, and rating are required" });
    }
    const newRating = await GameRating.create({
      user_id: userId,
      game_id: gameId,
      star_rate: rating || null,
      comment: comment || null,
    });
    await newRating.reload({
      include: [
        {
          model: User,
          as: "user",
          include: [
            { model: Profile, as: "profile" }, 
          ],
        },
      ],
    });
    res.status(201).json({
      success: true,
      data: newRating,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to submit rating",
    });
  }
};

export const editGameRating = async (req: Request, res: Response) => {
  try {
    const { userId, ratingId, rating, comment } = req.body;
    if (!userId) {
      return res
        .status(400)
        .json({ error: "ratingId and rating are required" });
    }
    const existingRating = await GameRating.findByPk(ratingId);
    if (!existingRating) {
      return res.status(404).json({ error: "Rating not found" });
    }

    if (existingRating.user_id !== userId) {
      return res
        .status(403)
        .json({ error: "Unauthorized to edit this rating" });
    }

    await existingRating.update({
      star_rate: rating || existingRating.star_rate,
      comment: comment || existingRating.comment,
    });

    res.status(200).json({
      success: true,
      data: existingRating,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to edit rating",
    });
  }
};

export const deleteGameRating = async (req: Request, res: Response) => {
  try {
    const { userId, ratingId } = req.body;
    if (!userId || !ratingId) {
      return res
        .status(400)
        .json({ error: "userId and ratingId are required" });
    }
    const existingRating = await GameRating.findByPk(ratingId);
    if (!existingRating) {
      return res.status(404).json({ error: "Rating not found" });
    }
    if (existingRating.user_id !== userId) {
      return res
        .status(403)
        .json({ error: "Unauthorized to delete this rating" });
    }
    await existingRating.destroy();
    res.status(200).json({
      success: true,
      message: "Rating deleted successfully",
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to delete rating",
    });
  }
};
