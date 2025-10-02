import { Request, Response } from "express";
import admin from "../firebase_admin";
import { sequelize } from "../joypadDB";
import { User } from "../models/user";
import { Profile } from "../models/profile";
import axios from "axios";
import { Transaction } from "sequelize";
import { sendVerificationEmail } from "../helpers/sendgrid";
import SocketManager from "../helpers/webSockets";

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
      },
      {
        include: [{ model: Profile, as: "profile" }],
        transaction: t,
      }
    );

    await t.commit();
    transactionCommitted = true;

    const baseUrl = process.env.APP_HOST;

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
      include: [{ model: Profile }],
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

    const user = await User.findByPk(localId, {
      include: [{ model: Profile, as: "profile" }],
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
