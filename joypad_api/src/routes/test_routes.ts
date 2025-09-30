import { Router } from "express";
import { connectionTest, tokenTest } from "../controllers/test_controller";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router()

router.get("/connTest",connectionTest);
router.get("/protected",authenticateToken,tokenTest)

export default router;