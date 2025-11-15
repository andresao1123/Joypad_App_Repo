import { Router } from "express";
import { getThreadAnswers,postAnswer,editAnswer,deleteAnswer,rateAnAnswer } from "../controllers/answer_controller";
import { authenticateToken } from "../middleware/authMiddleware";

export const answerRoutes = Router();

answerRoutes.get("/thread-answers", authenticateToken, getThreadAnswers);
answerRoutes.post("/post-answer", authenticateToken, postAnswer);
answerRoutes.put("/edit-answer", authenticateToken, editAnswer);
answerRoutes.delete("/delete-answer", authenticateToken, deleteAnswer);
answerRoutes.post("/rate-answer", authenticateToken, rateAnAnswer);