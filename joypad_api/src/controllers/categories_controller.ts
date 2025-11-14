import { Request, Response } from "express";
import { Category } from "../models/category";
import { Op } from "sequelize";

export const getAllCategories = async (req: Request, res: Response) => {
  try {
    const categories = await Category.findAll();
    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error: any) {
    console.error("error:", error.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

export class CategoriesController {
  static async createCategory(name: string): Promise<Category | null> {
    try {
      const existingCategory = await Category.findOne({
        where: { name: { [Op.like]: `%${name}%` } },
      });

      if (existingCategory) {
        return existingCategory;
      }
      const newCategory = await Category.create({ name });
      return newCategory;
    } catch (error: any) {
      console.log("error:", error.message || error);
      return null
    }
  }
}
