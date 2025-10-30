import { Request, Response } from "express";
import axios from "axios";
import {
  Game,
  GameDetails,
  GamesResponse,
  GameStoreLinks,
  StoreResponse,
} from "../models/game";
import { Store } from "../models/store";
import { Metadata } from "../models/metadata";
import { FavoriteListGame } from "../models/favorite_list_games";

const RAWG_KEY = process.env.RAWG_KEY;
const RAWG_STORES_URL = `https://api.rawg.io`;
const UPDATE_INTERVAL_DAYS = 7;

const getGames = async (): Promise<GamesResponse> => {
  const response = await axios.get(
    `${RAWG_STORES_URL}/api/games?key=${RAWG_KEY}`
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

export const syncGamesStores = async () => {
  const metaName = "RAWG Stores";
  const metaDomain = "api.rawg.io";
  const now = new Date();

  const meta = await Metadata.findOne({
    where: { name: metaName, domain: metaDomain },
  });

  const lastUpdate = meta ? new Date(meta.lastUpdate) : null;
  const needsUpdate =
    !lastUpdate ||
    (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24) >
      UPDATE_INTERVAL_DAYS;

  if (!needsUpdate) {
    console.log("Stores up-to-date");
    return;
  }

  const response = await axios.get(
    `${RAWG_STORES_URL}/api/stores?key=${RAWG_KEY}`
  );
  const stores = response.data as StoreResponse;

  for (const s of stores.results) {
    if (s.name === "Xbox 360 Store") {
      continue; // Skip Xbox 360 Store as it is no longer active
    }
    await Store.upsert({
      id: s.id,
      name: s.name,
      domain: s.domain,
      logo_url: `${s.name}.png`,
    });
  }

  if (meta) {
    meta.lastUpdate = now;
    await meta.save();
  } else {
    await Metadata.create({
      name: metaName,
      domain: metaDomain,
      lastUpdate: now,
    });
  }

  console.log(`Updated ${stores.results.length} stores.`);
};

export const getStores = async (req: Request, res: Response) => {
  try {
    const response = await Store.findAll();
    res.status(200).json({
      success: true,
      data: response,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stores",
    });
  }
};

export const getGameDetails = async (req: Request, res: Response) => {
  const { gameId } = req.query;
  if (!gameId || typeof gameId !== "string") {
    return res.status(400).json({
      success: false,
      message: "gameId parameter is required",
    });
  }

  try {
    const response = await axios.get(
      `${RAWG_STORES_URL}/api/games/${gameId}?key=${RAWG_KEY}`
    );

    const game: GameDetails = response.data;

    game.game_stores = await getGameStores(game.id.toString());

    res.status(200).json({
      success: true,
      data: game,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch game details",
    });
  }
};

const getGameStores = async (gameId: string): Promise<Store[]> => {
  try {
    const response = await axios.get(
      `${RAWG_STORES_URL}/api/games/${gameId}/stores?key=${RAWG_KEY}`
    );
    const data = response.data as GameStoreLinks;
    const result: Store[] = await Promise.all(
      data.results.map(async (link) => {
        const store = await Store.findOne({ where: { id: link.store_id } });
        if (store) {
          store.game_url = link.url;
          return store;
        }
        return [];
      })
    ).then((results) => results.filter((s): s is Store => s !== null));

    return result;
  } catch (error: any) {
    console.error("error:", error.message || error);
    return [];
  }
};

const buildFilterValues = (value: string): string[] => {
  return value
    .split(/[\s,;/|]+/)
    .map((v) => v.trim().toLowerCase())
    .filter((v) => v.length > 0);
};

const buildFilterParams = (filters: any) => {
  let filterParams = new URLSearchParams();
  for (const key in filters) {
    const value = filters[key];
    if (Array.isArray(value) && value.length > 0) {
      const combined = value.join(",");
      const normalized = buildFilterValues(combined);

      if (normalized.length > 0) filterParams.append(key, normalized.join(","));
    } else if (typeof value === "string" && value.trim() !== "") {
      const normalized = buildFilterValues(value);

      if (normalized.length > 0) filterParams.append(key, normalized.join(","));
    }
  }
  return filterParams;
};

/*

  Filter object must be like
  {
    "genres":"action,platformer,etc",
    "platform":"pc,playstation,etc",
    "dates": "2010-01-01,2018-12-31.1960-01-01,1969-12-31,etc" (in yyyy-mm-dd format),
    "metacritic": "80-100,55-70,etc",
    "developers":"valve,Electronic Arts"
  }

  is not mandatory to put all filters btw you can build only with one filter if you like

*/
export const searchOrFilterGames = async (req: Request, res: Response) => {
  const { query, filters,ordering } = req.body;
  try {
    let filterParams = new URLSearchParams();
    filterParams.append("key", RAWG_KEY!);
    if (query && query.trim() !== "") {
      filterParams.append("search", query.toLowerCase().trim());
    }
    if (filters && Object.keys(filters).length > 0) {
      var builtedFilters = buildFilterParams(filters);
      for (const [key, value] of builtedFilters) {
        filterParams.append(key, value);
      }
    }
    if(ordering && ordering.trim()!==""){
      filterParams.append("ordering", ordering);
    }

    console.log(`${RAWG_STORES_URL}/api/games?${filterParams.toString()}`)

    let response = await axios.get(
      `${RAWG_STORES_URL}/api/games?${filterParams.toString()}&page_size=40&search_exact=true`
    );

    const data = response.data as GamesResponse;

    let filteredResults = data.results;
    if (query && query.trim() !== "") {
      const lowerQuery = query.trim().toLowerCase();
      filteredResults = filteredResults.filter((game) =>
        game.name.toLowerCase().includes(lowerQuery)
      );
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to search games",
    });
  }
};

export const getUserFavoriteGames = async (req: Request, res: Response) => {
  const userId = req.query.userId as string;
  if (!userId) {
    return res
      .status(400)
      .json({ success: false, message: "userId parameter is required" });
  }
  try {
    var favoriteGames = await FavoriteListGame.findAll({
      where: { user_id: userId },
    });

    res.status(200).json({
      success: true,
      data: favoriteGames,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user's favorite games",
    });
  }
};

export const addUserFavoriteGame = async (req: Request, res: Response) => {
  const { userId, gameId } = req.body;
  if (!userId || !gameId) {
    return res.status(400).json({
      success: false,
      message: "userId and gameId are required",
    });
  }
  try{

    const existingGame = await FavoriteListGame.findOne({
      where: { user_id: userId,  game_id: gameId },
    });
    
    if (existingGame) {
      return res.status(409).json({
        success: false,
        message: "Game is already in favorite list",
      });
    }

    const gameDetails = await axios.get(
      `${RAWG_STORES_URL}/api/games/${gameId}?key=${RAWG_KEY}`
    )
    
    if(!gameDetails){
      return res.status(404).json({
        success: false,
        message: "Game not found",
      });
    }
    

    var favoriteGame = await FavoriteListGame.create({
      user_id: userId,
      game_id: gameDetails.data.id.toString(),
      game_name: gameDetails.data.name,
      game_logo_url: gameDetails.data.background_image || null,
    });

    res.status(201).json({
      success: true,
      data: favoriteGame,
    });

  }
  catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to add favorite game",
    });
  }
}

export const removeUserFavoriteGame = async (req: Request, res: Response) => {
  const { userId, gameId } = req.body;  
  if (!userId || !gameId) {
    return res.status(400).json({
      success: false,
      message: "userId and gameId are required",
    });
  }
  try{
    const deletedCount = await FavoriteListGame.destroy({
      where: { user_id: userId, game_id: gameId },
    });
    if(deletedCount===0){
      return  res.status(404).json({
        success: false,
        message: "Favorite game not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Favorite game removed successfully",
    });
  }
  catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to remove favorite game",
    });
  }
}