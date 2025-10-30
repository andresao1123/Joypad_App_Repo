import { Request, Response } from "express";
import { User } from "../models/user";
import { Profile } from "../models/profile";
import {
  deleteImageFromB2,
  getSignedUrl,
  uploadImageToB2,
} from "../helpers/backblaze";
import { Settings } from "../models/settings";

export const completeUserProfile = async (req: Request, res: Response) => {
  const { user_id, phone, birthday } = req.body;
  const profile_picture = req.file;

  if (!user_id || !birthday) {
    return res
      .status(400)
      .json({ success: false, message: "user_id and birthday are required" });
  }

  try {
    const user = await User.findByPk(user_id, {
      include: [{ model: Profile, as: "profile" },{ model: Settings, as: "settings" }],
    });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    let profileFileName: string = "";

    if (profile_picture) {
      profileFileName = await uploadImageToB2(profile_picture);
    }

    await Promise.all([
      user.profile.update({
        profile_photo: profileFileName,
        phone: phone || null,
        birthday: new Date(birthday),
      }),
      user.update({ profile_completed: true }),
    ]);

    const updatedUser = await User.findByPk(user_id, {
      include: [{ model: Profile, as: "profile" },{ model: Settings, as: "settings" }],
    });

    res.status(200).json({
      success: true,
      user: updatedUser!.toJSON(),
    });
  } catch (error) {
    console.error("Error completing profile:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }

  return { success: true, message: "Profile completed successfully" };
};

export const updateProfile = async (req: Request, res: Response) => {
  const { user_id, username, birthday, phone } = req.body;
  const profile_picture = req.file;

  if (!user_id) {
    return res
      .status(400)
      .json({ success: false, message: "user_id is required" });
  }
  try {
    const user = await User.findByPk(user_id, {
      include: [{ model: Profile, as: "profile" },{ model: Settings, as: "settings" }],
    });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    let newProfilePictureUrl: string | null = null;
    if (
      user.profile.profile_photo &&
      user.profile.profile_photo !== "" &&
      profile_picture
    ) {
      await deleteImageFromB2(user.profile.profile_photo);
      newProfilePictureUrl = await uploadImageToB2(profile_picture);
    }

    await user.profile.update({
      username:
        username && username.trim() !== "" ? username : user.profile.username,
      birthday: birthday ? new Date(birthday) : user.profile.birthday,
      phone: phone || user.profile.phone,
      profile_photo: newProfilePictureUrl || user.profile.profile_photo,
    });

    const updatedUser = await User.findByPk(user_id, {
      include: [{ model: Profile, as: "profile" },{ model: Settings, as: "settings" }],
    });
    res.status(200).json({
      success: true,
      user: updatedUser!.toJSON(),
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const getImageUrl = async (req: Request, res: Response) => {
  const { filename } = req.body;
  if (!filename) {
    return res
      .status(400)
      .json({ success: false, message: "filename is required" });
  }
  try {
    const imageUrl = await getSignedUrl(filename);
    return res.json({ success: true, imageUrl });
  } catch (error) {
    console.error("Error getting image URL:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};
