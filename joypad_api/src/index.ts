import express, { Request, Response } from "express";
import dotenv from "dotenv";
import {generateToken, validateTokenRequest } from "./middleware/authMiddleware";
import testRoutes from "./routes/test_routes"

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.post("/api/getToken", validateTokenRequest, (req, res) => {
  const { clientId } = req.body;

  try {
    const token = generateToken({
      clientId,
      role: "mobile_app",
      platform: req.headers["user-agent"]?.includes("iOS") ? "ios" : "android",
      issued_at: Math.floor(Date.now() / 1000),
    });

    res.json(token);
  } catch (error) {
    console.error("Token generation error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

const apiRouter = express.Router();

apiRouter.use("/test", testRoutes);

app.use("/api", apiRouter);


app.get("/", (req: Request, res: Response) => {
  res.send("Hello from Joypad API!");
});

app.listen(PORT, async () => {
  console.log(`Joypad API is running on http://localhost:${PORT}`);
});
