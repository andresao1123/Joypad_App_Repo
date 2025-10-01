import { Request, Response } from "express";
import admin from "../firebase_admin";
import { sequelize } from "../joypadDB";
import { User } from "../models/user";
import { Profile } from "../models/profile";

export const registerUser = async (req: Request, res: Response) => {
  const { user } = req.body;

  if (!user?.email || !user?.password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  const t = await sequelize.transaction();

  let userRecord: admin.auth.UserRecord | null = null;

  try {
    userRecord = await admin.auth().createUser({
      email: user.email,
      password: user.password,
    });

    const userProfile: Profile = user.profile;

    user.id = userRecord.uid;

    userProfile.user_id = user.id;

    var newUser = await User.create({ ...user }, { transaction: t });
    await Profile.create({ ...userProfile }, { transaction: t });

    await t.commit();

    const baseUrl = process.env.APP_HOST;

    const actionCodeSettings = {
      url: `${baseUrl}/verify-email?uid=${userRecord.uid}`,
      handleCodeInApp: false,
    };

    const verificationLink = await admin
      .auth()
      .generateEmailVerificationLink(user.email, actionCodeSettings);

    res.status(201).json({
      success: true,
      user: {
        ...newUser.get({ plain: true }),
        profile: userProfile,
      },
    });
  } catch (error: any) {
    console.error(error);

    await t.rollback();

    if (userRecord) {
      try {
        await admin.auth().deleteUser(userRecord.uid);
      } catch (firebaseError) {
        console.error("Error deleting Firebase user:", firebaseError);
      }
    }

    res.status(400).json({ success: false, message: error.message });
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

    const user = await User.findByPk(uidStr as string);
    if (!user) return res.status(404).json({ message: "User not found" });

    if(user.verified){
       return res.status(404).json({ message: "User is already verified" });
    }

    user.verified = true;
    await user.save();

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


export const login = async (req: Request, res: Response) => {};
