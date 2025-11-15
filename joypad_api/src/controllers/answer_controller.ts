import { Request, Response } from "express";
import { Answer } from "../models/answer";
import { User } from "../models/user";
import { Sequelize } from "sequelize";

export const getThreadAnswers = async (req: Request, res: Response) => {
  const { threadId } = req.query as { threadId?: number };

  if (!threadId) {
    return res.status(400).json({ error: "Missing threadId" });
  }

  try {
    const answers = await Answer.findAll({
      where: { thread_id: threadId },
      include: [
        {
          model: Answer,
          as: "replies",
          include: [
            {
              model: User,
              as: "creator",
            },
            {
              model: Answer,
              as: "replies",
              include: [
                {
                  model: User,
                  as: "creator",
                },
                {
                  model: Answer,
                  as: "replies",
                  include: [
                    {
                      model: User,
                      as: "creator",
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          model: User,
          as: "creator",
        },
      ],
      order: [
        [Sequelize.literal("up_votes - down_votes"), "DESC"],
        ["created_at", "DESC"],
      ],
    });

    res.status(200).json({
      success: true,
      data: answers,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch answers",
    });
  }
};

export const postAnswer = async (req: Request, res: Response) => {
  const { thread_id, content, creator_id, answer_id } = req.body;   
    if (!thread_id || !content || !creator_id) {
        return res.status(400).json({
            success: false,
            message: "thread_id, content, and creator_id are required",
        });
    }
    try {
        const newAnswer = await Answer.create({
            thread_id,
            comment:content,
            creator_id,
            answer_id: answer_id || null
        });
        res.status(201).json({
            success: true,
            data: newAnswer,
        });
    }
    catch (error: any) {
        console.error("error:", error.message || error);
        res.status(500).json({
            success: false,
            message: "Failed to post answer",
        });
    }
}

export const editAnswer = async (req: Request, res: Response) => {
  const { answerId, content, userId } = req.body;
  if (!answerId || !content) {
    return res.status(400).json({
      success: false,
      message: "answerId and content are required",
    });
  }

  if(!userId){
    return res.status(400).json({
      success: false,
      message: "userId is required",
    });
  }
    try {
        const answer =  await Answer.findByPk(answerId,{include: [{ model: User, as: "creator" }]});
        if (!answer) {
            return res.status(404).json({
                success: false,
                message: "Answer not found",
            });
        }
        if (answer.creator_id !== userId) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to edit this answer",
            });
        }
        await answer.update({ comment: content || answer.comment });
        res.status(200).json({
            success: true,
            data: answer,
        });
    } catch (error: any) {
        console.error("error:", error.message || error);
        res.status(500).json({
            success: false,
            message: "Failed to edit answer",
        });
    }
};

export const deleteAnswer = async (req: Request, res: Response) => {
  const { answerId, userId } = req.body;
  if (!answerId) {
    return res
      .status(400)
      .json({ success: false, message: "answerId is required" });
  }
    if(!userId){
        return res.status(400).json({
            success: false,
            message: "userId is required",
        });
    }
    try {
        const answer = await Answer.findByPk(answerId);
        if (!answer) {
            return res.status(404).json({
                success: false,
                message: "Answer not found",
            });
        }
        if (answer.creator_id !== userId) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to delete this answer",
            });
        }
        await answer.destroy();
        res.status(200).json({
            success: true,
            message: "Answer deleted successfully",
        });
    } catch (error: any) {
        console.error("error:", error.message || error);
        res.status(500).json({
            success: false,
            message: "Failed to delete answer",
        });
    }
};

export const rateAnAnswer = async (req:Request,res:Response) => {
    const {answerId, upVote,downVote} = req.body;
    if(!answerId){
        return res.status(400).json({
            success: false,
            message: "answerId is required",
        });
    }
    if(!upVote && !downVote){
        return res.status(400).json({
            success: false,
            message: "Either upVote or downVote must be true",
        });
    }
    try {
        const answer = await Answer.findByPk(answerId);
        if (!answer) {
            return res.status(404).json({
                success: false,
                message: "Answer not found",
            });
        }
        if(upVote){
            await answer.increment('up_votes');
        }
        if(downVote){
            await answer.increment('down_votes');
        }
        res.status(200).json({
            success: true,
            data: answer,
        });
    } catch (error: any) {
        console.error("error:", error.message || error);
        res.status(500).json({
            success: false,
            message: "Failed to rate answer",
        });
    }
}
