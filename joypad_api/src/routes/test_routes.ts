import { Router } from "express";
import { connectionTest, tokenTest } from "../controllers/test_controller";
import { authenticateToken } from "../middleware/authMiddleware";

export const testRoutes = Router();

testRoutes.get("/connTest",connectionTest);
testRoutes.get("/protected",authenticateToken,tokenTest)
