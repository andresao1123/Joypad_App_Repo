import express, { Request, Response } from "express";
import dotenv from "dotenv";
import { sequelize } from "./joypadDB";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Test route
app.get("/test", async (req: Request, res: Response) => {
  try {
    await sequelize.authenticate();
    res.json({ status: "ok", message: "Database connection successful!" });
  } catch (error) {
    console.error("Database connection failed:", error);
    res.status(500).json({ status: "error", message: "Database connection failed", error });
  }
});


app.get("/", (req: Request, res: Response) => {
  res.send("Hello from Joypad API!");
});


app.listen(PORT, async () => {
  console.log(`Joypad API is running on http://localhost:${PORT}`);

});
