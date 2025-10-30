import { Request, Response } from "express";
import admin from "../firebase_admin";
import { sequelize } from "../joypadDB";
import { User } from "../models/user";
import { Profile } from "../models/profile";
import axios from "axios";
import { Transaction } from "sequelize";
import {
  sendRecoverPasswordEmail,
  sendVerificationEmail,
} from "../helpers/sendgrid";
import SocketManager from "../helpers/webSockets";
import { VerificationCode } from "../models/verification_code";
import { Settings } from "../models/settings";

export const registerUser = async (req: Request, res: Response) => {
  const { user } = req.body;
  const { password } = req.body;

  if (!user?.email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  const t: Transaction = await sequelize.transaction();
  let transactionCommitted = false;

  let userRecord: admin.auth.UserRecord | null = null;

  let newUser: User | null = null;

  try {
    userRecord = await admin.auth().createUser({
      email: user.email,
      password: password,
    });

    newUser = await User.create(
      {
        id: userRecord.uid,
        ...user,
        settings: {},
      },
      {
        include: [
          { model: Profile, as: "profile" },
          { model: Settings, as: "settings" },
        ],
        transaction: t,
      }
    );

    await t.commit();
    transactionCommitted = true;

    const baseUrl =
      process.env.NODE_ENV == "prod"
        ? process.env.APP_HOST
        : process.env.APP_HOST_DEV;

    let url = `${baseUrl}/api/auth/verify-email?uid=${userRecord.uid}`;

    await sendVerificationEmail(user.email, url);

    console.log(newUser.toJSON());

    res.status(201).json({
      success: true,
      user: newUser.toJSON(),
    });
  } catch (error: any) {
    console.error(error);

    if (!transactionCommitted) {
      await t.rollback();
    } else if (newUser) {
      try {
        await Profile.destroy({ where: { user_id: newUser.id } });
        await Settings.destroy({ where: { user_id: newUser.id } });
        await User.destroy({ where: { id: newUser.id } });
      } catch (dbCleanupError) {
        console.error("Failed to delete DB user after commit:", dbCleanupError);
      }
    }

    if (userRecord) {
      try {
        await admin.auth().deleteUser(userRecord.uid);
      } catch (firebaseError) {
        console.error("Failed to delete Firebase user:", firebaseError);
      }
    }
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to register user",
    });
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  const uidRaw = req.query.uid;
  const uidStr = Array.isArray(uidRaw)
    ? uidRaw[0]
    : (uidRaw as string | undefined);
  try {
    if (!uidStr) {
      return res.status(400).json({ message: "uid is required" });
    }

    await admin.auth().updateUser(uidStr as string, { emailVerified: true });

    const user = await User.findByPk(uidStr as string, {
      include: [{ model: Profile, as: "profile" }],
    });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.verified) {
      return res.status(404).json({ message: "User is already verified" });
    }

    user.verified = true;
    await user.save();

    const socketManager = SocketManager.getInstance();
    socketManager.emitToUser(user.id, "emailVerified", {
      success: true,
      user: user.toJSON(),
    });

    res.send(`
      <html>
        <body>
          <script>
            alert("Email verified successfully!");
            window.close(); 
          </script>
        </body>
      </html>
    `);
  } catch (err) {
    console.error(err);
    res.status(400).send(`
      <html>
        <body>
          <script>
            alert("there was an error during email verification, try again later.");
            window.close();
          </script>
        </body>
      </html>
    `);
  }
};

export const login = async (req: Request, res: Response) => {
  console.log("LOGIN BODY INICIO:", req.body);
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Email and password required" });
  }
  try {
    const firebaseResponse = await axios.post(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${process.env.FIREBASE_API_KEY}`,
      {
        email,
        password,
        returnSecureToken: true,
      }
    );

    const { localId, email: firebaseEmail } = firebaseResponse.data;

    var userSettings = await Settings.findOne({ where: { user_id: localId } });
    if (!userSettings) {
      const userSettings = await Settings.create({
        user_id: localId,
      });
    }

    const user = await User.findByPk(localId, {
      include: [
        { model: Profile, as: "profile" },
        { model: Settings, as: "settings" },
      ],
    });

    res.status(200).json({
      success: true,
      user: user!.toJSON(),
    });
  } catch (error: any) {
    console.error(
      "Firebase login error:",
      error.response?.data || error.message
    );
    res
      .status(401)
      .json({ success: false, message: "Invalid email or password" });
  }
};

export const requestRecoverPassword = async (req: Request, res: Response) => {
  const { email } = req.body;

  if (!email) {
    return res
      .status(400)
      .json({ success: false, message: "Email is required" });
  }

  try {
    const user = await User.findOne({
      where: { email },
      include: [{ model: Profile, as: "profile" }],
    });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const previousActiveCode = await VerificationCode.findOne({
      where: { user_id: user.id, active: true },
    });

    if (previousActiveCode) {
      await previousActiveCode.destroy();
    }

    let code: number = 0;
    let codeStr: string = "";

    while (true) {
      code = Math.floor(Math.random() * 10000);
      codeStr = code.toString().padStart(4, "0");

      const existingCode = await VerificationCode.findOne({
        where: { code: codeStr, active: true },
      });

      if (!existingCode) {
        break;
      }
    }

    let expiry = process.env.RECOVER_CODE_LIVE_TIME
      ? parseInt(process.env.RECOVER_CODE_LIVE_TIME)
      : 300;

    await VerificationCode.create({
      user_id: user.id,
      code: codeStr,
      expiry: expiry,
      active: true,
    });

    await sendRecoverPasswordEmail(
      email,
      codeStr,
      user.profile.username,
      expiry
    );

    res.status(200).json({
      success: true,
      message: "Recovery code sent to email",
    });
  } catch (error) {
    console.error("Password recovery error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const VerifyCode = async (req: Request, res: Response) => {
  const { code, email } = req.body;

  if (!code) {
    return res
      .status(400)
      .json({ success: false, message: "Code is required" });
  }
  if (!email) {
    return res
      .status(400)
      .json({ success: false, message: "email is required" });
  }

  try {
    const record = await VerificationCode.findOne({
      where: { code: code, active: true },
      include: [{ model: User, as: "user" }],
    });

    if (!record) {
      return res.status(404).json({ success: false, message: "Invalid code" });
    }

    if (record.user.email !== email) {
      return res.status(403).json({
        success: false,
        message: "code doesn't correspond to this email",
      });
    }

    const currentTime = Math.floor(Date.now() / 1000);
    const createdAt = Math.floor(new Date(record.created_at!).getTime() / 1000);
    const expiresAt = createdAt + record.expiry;

    if (currentTime > expiresAt) {
      return res.status(400).json({
        success: false,
        message: "Code has expired",
      });
    }

    const user = await User.findByPk(record.user_id, {
      include: [{ model: Profile, as: "profile" }],
    });

    await record.update({ active: false });

    await record.save();

    await record.destroy();

    res.status(200).json({
      success: true,
      message: "Code verified successfully",
      user_id: user?.id,
    });
  } catch (error) {
    console.error("Code verification error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const ChangePassword = async (req: Request, res: Response) => {
  const { newPassword, user_id } = req.body;
  if (!newPassword) {
    return res
      .status(400)
      .json({ success: false, message: "newPassword is required" });
  }
  if (!user_id) {
    return res
      .status(400)
      .json({ success: false, message: "user_id is required" });
  }
  try {
    await admin.auth().updateUser(user_id, { password: newPassword });
    res
      .status(200)
      .json({ success: true, message: "Password updated successfully" });
  } catch (error: any) {
    console.error("Password reset error:", error);
    return res.status(400).json({
      success: false,
      message: error.code || "Failed to update password",
    });
  }
};
