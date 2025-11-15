import { Request, Response } from "express";
import { Thread } from "../models/thread";
import { Category } from "../models/category";
import { CategoriesController } from "./categories_controller";

export const getAllCategoryThreads = async (req: Request, res: Response) => {
  try {
    const { category_id } = req.query as { category_id?: number };

    if (!category_id) {
      return res
        .status(400)
        .json({ success: false, message: "category_id is required" });
    }

    const threads = await Thread.findAll({
      include: [
        {
          model: Category,
          as: "categories",
          attributes: ["id", "name"],
          where: { id: category_id },
          through: { attributes: [] },
        },
      ],
    });
    res.status(200).json({
      success: true,
      data: threads,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch threads",
    });
  }
};

export const createThread = async (req: Request, res: Response) => {
  const { title, category, content, userId } = req.body;
  if (!title || !category || !content || !userId) {
    return res.status(400).json({
      success: false,
      message: "title, content, and userId are required",
    });
  }

  let categoryAttr: Category | null;

  if (typeof category === "number") {
    categoryAttr = await Category.findByPk(category);
  } else if (typeof category === "string") {
    categoryAttr = await CategoriesController.createCategory(category);
  }

  try {
    const newThread = await Thread.create({
      creator_id: userId,
      title,
      comment: content,
    });

    await newThread.addCategory(categoryAttr!.id);

    res.status(201).json({
      success: true,
      data: newThread,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to create thread",
    });
  }
};

export const getThread = async (req: Request, res: Response) => {
    const { threadId } = req.query as { threadId?: number };

    if (!threadId) {
      return res
        .status(400)
        .json({ success: false, message: "threadId is required" });
    }
    
    try {  
        const thread = await Thread.findByPk(threadId, {
            include: [
                {
                    model: Category,
                    as: "categories",
                    attributes: ["id", "name"],
                    through: { attributes: [] },
                },
            ],
        });
        if (!thread) {
            return res
                .status(404)
                .json({ success: false, message: "Thread not found" });
        }
        res.status(200).json({
            success: true,
            data: thread,
        });
    } catch (error: any) {
        console.error("error:", error.message || error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch thread",
        });
    }
}

export const editThread = async (req: Request, res: Response) => {
  const { threadId, content } = req.body;
  if (!threadId ) {
    return res.status(400).json({
      success: false,
      message: "threadId, title, and content are required",
    });
  }
    try {
        const thread = await Thread.findByPk(threadId);
        if (!thread) {
            return res
                .status(404)
                .json({ success: false, message: "Thread not found" });
        }
        await thread.update({ comment: content || thread.comment });
        res.status(200).json({
            success: true,
            data: thread,
        });
    } catch (error: any) {
        console.error("error:", error.message || error);
        res.status(500).json({
            success: false,
            message: "Failed to edit thread",
        });
    }
};
export const deleteThread = async (req: Request, res: Response) => {
  const { threadId } = req.body;
  if (!threadId) {
    return res.status(400).json({
      success: false,
      message: "threadId is required",
    });
  }
    try {
        const thread = await Thread.findByPk(threadId);
        if (!thread) {
            return res
                .status(404)
                .json({ success: false, message: "Thread not found" });
        }
        await thread.destroy();
        res.status(200).json({
            success: true,
            message: "Thread deleted successfully",
        });
    } catch (error: any) {
        console.error("error:", error.message || error);
        res.status(500).json({
            success: false,
            message: "Failed to delete thread",
        });
    }
};