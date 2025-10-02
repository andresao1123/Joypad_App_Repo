import express, { Request, Response, Router } from "express";
import dotenv from "dotenv";
import {generateToken, validateTokenRequest } from "./middleware/authMiddleware";
import {testRoutes} from "./routes/test_routes"
import {gamesRoutes} from "./routes/games_routes"
import { authRoutes } from "./routes/auth_routes";
import { corsMiddleware } from "./middleware/corsMiddleware";
import http from "http";
import SocketManager from "./helpers/webSockets";

dotenv.config();

const app = express();



const PORT = process.env.PORT || 3000;


const server = http.createServer(app);
SocketManager.init(server);

function mountRoutes(router: Router, routes: { path: string; handler: Router }[], basePath = "/api") {
  routes.forEach(r => router.use(r.path, r.handler));
  app.use(basePath, router);
}

app.use(corsMiddleware);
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

const routes = [
  { path: "/test", handler: testRoutes },
  { path: "/games", handler: gamesRoutes },
  { path: "/auth", handler: authRoutes },
];

const apiRouter = Router();
mountRoutes(apiRouter, routes, "/api");


app.get("/", (req: Request, res: Response) => {
  res.send("Hello from Joypad API!");
});


server.listen(PORT, () => {
  console.log(`Joypad API corriendo en http://localhost:${PORT}`);
});
