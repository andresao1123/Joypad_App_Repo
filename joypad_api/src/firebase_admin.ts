import admin from "firebase-admin";
import dotenv from "dotenv";
dotenv.config();

// Initialize only once
if (!admin.apps.length) {

  console.log("Initializing Firebase Admin SDK:", process.env.FIREBASE_PRIVATE_KEY!);


  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID!,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
      privateKey: process.env.FIREBASE_PRIVATE_KEY!,
    }),
  });
}

export default admin;