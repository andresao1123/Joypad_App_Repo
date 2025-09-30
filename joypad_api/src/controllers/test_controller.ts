import { Request, Response } from "express";
import { sequelize } from "../joypadDB";

export const tokenTest = (req: Request, res: Response) => {
  res.json({ message: "Access granted!", user: (req as any).user });
};


export const connectionTest = (async (req: Request, res: Response) => {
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