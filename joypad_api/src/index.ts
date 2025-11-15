import express, { Request, Response, Router } from "express";
import dotenv from "dotenv";
import {
  generateToken,
  validateTokenRequest,
} from "./middleware/authMiddleware";
import { testRoutes } from "./routes/test_routes";
import { gamesRoutes } from "./routes/games_routes";
import { authRoutes } from "./routes/auth_routes";
import { corsMiddleware } from "./middleware/corsMiddleware";
import http from "http";
import SocketManager from "./helpers/webSockets";
import { userRoutes } from "./routes/user_routes";
import { syncGamesStores } from "./controllers/games_controller";
import path from "path";
import { settingsRoutes } from "./routes/settings_routes";
import twilio from "twilio";
import { ratingsRoutes } from "./routes/ratings_routes";
import { threadRoutes } from "./routes/thread_routes";
import { answerRoutes } from "./routes/answer_routes";
import { categoryRouter } from "./routes/categories_routes";

dotenv.config();

const app = express();
const publicPath = path.join(__dirname, "../public");
app.use("/public", express.static(publicPath));

const PORT = process.env.PORT || 3000;

app.use(corsMiddleware);
app.use(express.json());

const twillio_client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);
export { twillio_client };

const server = http.createServer(app);
SocketManager.init(server);

function mountRoutes(
  router: Router,
  routes: { path: string; handler: Router }[],
  basePath = "/api"
) {
  routes.forEach((r) => router.use(r.path, r.handler));
  app.use(basePath, router);
}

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

app.get("/api/socket-test/:userId", (req: Request, res: Response) => {
  const { userId } = req.params;

  try {
    const socketManager = SocketManager.getInstance();
    const roomInfo = socketManager.getRoomInfo(userId as string);

    console.log(`Test socket para usuario: ${userId}`);

    // Emitir evento de prueba
    socketManager.emitToUser(userId as string, "test-event", {
      message: "Test desde API",
      timestamp: new Date().toISOString(),
    });

    res.json({
      success: true,
      userId,
      roomInfo,
      totalConnected: socketManager.getConnectedSockets(),
      message: "Evento emitido. Revisa la app móvil.",
    });
  } catch (error: any) {
    console.error("Error en socket test:", error);
    res.status(500).json({ error: error.message });
  }
});

const routes = [
  { path: "/test", handler: testRoutes },
  { path: "/games", handler: gamesRoutes },
  { path: "/auth", handler: authRoutes },
  { path: "/user", handler: userRoutes },
  { path: "/settings", handler: settingsRoutes },
  { path: "/ratings", handler: ratingsRoutes },
  { path: "/threads", handler: threadRoutes },
  { path: "/answers", handler: answerRoutes },
  { path: "/categories", handler: categoryRouter },
];

const apiRouter = Router();
mountRoutes(apiRouter, routes, "/api");

app.get("/", (req: Request, res: Response) => {
  res.send("Hello from Joypad API!");
});

server.listen(PORT, () => {
  console.log(`Joypad API corriendo en http://localhost:${PORT}`);

  (async () => {
    try {
      await syncGamesStores();
      console.log("Stores synchronized successfully.");
    } catch (error) {
      console.error("error while synchronizing the stores: ", error);
    }
  })();
});
