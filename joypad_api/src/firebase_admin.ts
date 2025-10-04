import admin from "firebase-admin";
import dotenv from "dotenv";
dotenv.config();

// Initialize only once
if (!admin.apps.length) {
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  console.log("Private key first 50 chars:", privateKey?.substring(0, 50));

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID!,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
      privateKey: privateKey!,
    }),
  });

}

async function checkFirebaseConnection() {
  try {
    // Intentar listar los primeros 1 usuarios como prueba
    const listUsersResult = await admin.auth().listUsers(1);
    console.log("Firebase Admin SDK conected successfully.");
  } catch (error) {
    console.error("Error conecting to Firebase Admin SDK:", error);
  }
}

checkFirebaseConnection();

export default admin;