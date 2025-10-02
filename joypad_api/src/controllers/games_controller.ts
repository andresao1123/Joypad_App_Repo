import { Request, Response } from "express";
import axios from "axios";
import { GamesResponse } from "../models/game";

const RAWG_KEY = process.env.RAWG_KEY;

const getGames = async (): Promise<GamesResponse> => {
  const response = await axios.get(
    `https://api.rawg.io/api/games?key=${RAWG_KEY}`
  );
  return response.data;
};

export const useGamesApi = async (req: Request, res: Response) => {
  try {
    const data = await getGames();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("RAWG API error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch games",
    });
  }
};
