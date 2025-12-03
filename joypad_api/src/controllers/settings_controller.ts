import { Request, Response } from "express";
import { Settings, SettingsAttributes } from "../models/settings";
import { twillio_client } from "..";
import { User } from "../models/user";
import { Profile } from "../models/profile";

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

    const user = await User.findByPk(user_id, {
      include: [
        { model: Profile, as: "profile" },
        { model: Settings, as: "settings" },
      ],
    });

    return res.status(200).json({
      success: true,
      user: user,
    });
  } catch (error) {
    console.error("Error fetching user settings:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const createOtp = async (req: Request, res: Response) => {
  const { user_id } = req.body;
  if (user_id === undefined || user_id === null || user_id === "") {
    return res
      .status(400)
      .json({ success: false, message: "user_id is required" });
  }

  try {
    console.log("[2FA] createOtp requested", { userId: user_id });

    const userSettings = await Settings.findOne({ where: { user_id } });
    if (!userSettings) {
      console.log("[2FA] createOtp missing settings", { userId: user_id });

      return res
        .status(404)
        .json({ success: false, message: "User settings not found" });
    }

    const userFactor = await createTotpFactor(user_id);

    console.log("[2FA] TOTP factor created", {
      userId: user_id,
      factorSid: (userFactor as any).sid,
    });

    await userSettings.update({
      factor_sid: (userFactor as any).sid,
    });

    const user = await User.findByPk(user_id, {
      include: [
        { model: Profile, as: "profile" },
        { model: Settings, as: "settings" },
      ],
    });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    console.log("[2FA] createOtp completed", {
      userId: user_id,
      factorSid: (userFactor as any).sid,
    });

    return res.status(200).json({
      success: true,
      user: user,
      factor: userFactor,
    });
  } catch (error) {
    console.error("Error enabling OTP:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const enableOtp = async (req: Request, res: Response) => {
  const { user_id, factor_sid, code } = req.body;

  if (user_id === undefined || user_id === null || user_id === "") {
    return res
      .status(400)
      .json({ success: false, message: "user_id is required" });
  }
  if (factor_sid === undefined || factor_sid === null || factor_sid === "") {
    return res
      .status(400)
      .json({ success: false, message: "factor_sid is required" });
  }
  if (code === undefined || code === null || code === "") {
    return res
      .status(400)
      .json({ success: false, message: "code is required" });
  }
  try {
    const verification_check = await twillio_client.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID!)
      .entities(user_id)
      .factors(factor_sid)
      .update({
        authPayload: code,
      });

    console.log("verification_check:", verification_check);

    if (verification_check.status === "verified") {
      const userSettings = await Settings.findOne({ where: { user_id } });
      if (!userSettings) {
        return res
          .status(404)
          .json({ success: false, message: "User settings not found" });
      }
      await userSettings.update({
        otp_on: true,
      });
      const user = await User.findByPk(user_id, {
        include: [
          { model: Profile, as: "profile" },
          { model: Settings, as: "settings" },
        ],
      });
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }
      return res.status(200).json({
        success: true,
        user: user,
      });
    } else {
      return res
        .status(400)
        .json({ success: false, message: "Invalid OTP code" });
    }
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const checkTotpCode = async (req: Request, res: Response) => {
  const { user_id, factor_sid, code } = req.body;

  if (user_id === undefined || user_id === null || user_id === "") {
    return res
      .status(400)
      .json({ success: false, message: "user_id is required" });
  }

  if (factor_sid === undefined || factor_sid === null || factor_sid === "") {
    return res
      .status(400)
      .json({ success: false, message: "factorSid is required" });
  }

  if (code === undefined || code === null || code === "") {
    return res
      .status(400)
      .json({ success: false, message: "code is required" });
  }
  try {
    const challenge = await twillio_client.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID!)
      .entities(user_id)
      .challenges
      .create({
        factorSid: factor_sid,
        authPayload: code,
      });

    if (challenge.status === "approved") {
      return res.status(200).json({ success: true, message: "Code is valid" });
    } else {
      return res.status(400).json({ success: false, message: "Invalid code" });
    }
  } catch (error) {
    console.error("Error checking TOTP code:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const disableOtp = async (req: Request, res: Response) => {
  const { user_id } = req.body;
  if (user_id === undefined || user_id === null || user_id === "") {
    return res
      .status(400)
      .json({ success: false, message: "user_id is required" });
  }
  try {
    const factors = await twillio_client.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID!)
      .entities(user_id)
      .factors
      .list();

    for (const factor of factors) {
      if (factor.factorType === 'totp') {
        console.log(`Deleting factor: ${factor.sid}`);
        await twillio_client.verify.v2
          .services(process.env.TWILIO_VERIFY_SERVICE_SID!)
          .entities(user_id)
          .factors(factor.sid)
          .remove();
        console.log(`Factor ${factor.sid} deleted successfully`);
      }
    }
    const userSettings = await Settings.findOne({ where: { user_id } });
    if (!userSettings) {
      return res
        .status(404)
        .json({ success: false, message: "User settings not found" });
    }
    await userSettings.update({
      factor_sid: null,
      otp_on: false,
    });
    const user = await User.findByPk(user_id, {
      include: [
        { model: Profile, as: "profile" },
        { model: Settings, as: "settings" },
      ],
    });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    return res.status(200).json({
      success: true,
      user: user,
    });
  } catch (error) {
    console.error("Error disabling OTP:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

const createTotpFactor = async (identity: string): Promise<Object> => {
  const factor = await twillio_client.verify.v2
    .services(process.env.TWILIO_VERIFY_SERVICE_SID!)
    .entities(identity)
    .newFactors.create({
      friendlyName: "Joypad",
      factorType: "totp",
    });

  console.log("TOTP factor created!");
  console.log("Scan this QR code:", factor.binding.uri);
  return factor;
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
