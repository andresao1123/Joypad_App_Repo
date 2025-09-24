import express, { Request, Response } from "express";
import dotenv from "dotenv";
import { sequelize } from "./joypadDB";
import { authenticateToken, generateToken, validateTokenRequest } from "./middleware/authMiddleware";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.post("/getToken", validateTokenRequest, (req, res) => {
  const { clientId } = req.body;

  try {
    const token = generateToken({
      clientId,
      role: "mobile_app",
      // Opcional: agregar más datos al token
      platform: req.headers["user-agent"]?.includes("iOS") ? "ios" : "android",
      issued_at: Math.floor(Date.now() / 1000),
    });

    res.json(token);
  } catch (error) {
    console.error("Token generation error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/protected", authenticateToken, (req, res) => {
  res.json({ message: "Access granted!", user: (req as any).user });
});

// Test route
app.get("/test", async (req: Request, res: Response) => {
  try {
    await sequelize.authenticate();
    res.json({ status: "ok", message: "Database connection successful!" });
  } catch (error) {
    console.error("Database connection failed:", error);
    res
      .status(500)
      .json({ status: "error", message: "Database connection failed", error });
  }
});

app.get("/", (req: Request, res: Response) => {
  res.send("Hello from Joypad API!");
});

app.listen(PORT, async () => {
  console.log(`Joypad API is running on http://localhost:${PORT}`);
});
