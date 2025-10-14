import { Request, Response } from "express";
import { Settings, SettingsAttributes } from "../models/settings";

export const updateSettings = async (req: Request, res: Response) => {
  const { user_id, user_settings } = req.body as {
    user_id: string;
    user_settings: Partial<SettingsAttributes>;
  };

  if (user_id === undefined || user_id === null || user_id === "") {
    return res
      .status(400)
      .json({ success: false, message: "user_id is required" });
  }

  if (!user_settings || Object.keys(user_settings).length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "user_settings is required" });
  }

  let userSettings;
  try {
    userSettings = await Settings.findOne({ where: { user_id } });
    if (!userSettings) {
      return res
        .status(404)
        .json({ success: false, message: "Settings not found for user" });
    }

    await userSettings.update(user_settings);
  } catch (error) {
    console.error("Error fetching user settings:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};


export const getSettings = async (req: Request, res: Response) => {
  const { user_id } = req.body;
    if (user_id === undefined || user_id === null || user_id === "") {
    return res
        .status(400)
        .json({ success: false, message: "user_id is required" });
  }
    try {
    const userSettings = await Settings.findOne({ where: { user_id } });
    if (!userSettings) {
      return res
        .status(404)
        .json({ success: false, message: "Settings not found for user" });
    }
    res.status(200).json({
      success: true,
      settings: userSettings.toJSON(),
    });
  } catch (error) {
    console.error("Error fetching user settings:", error);
    return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
};
