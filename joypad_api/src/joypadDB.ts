import { Sequelize } from "sequelize";
import { User } from "./models/user";
import { Profile } from "./models/profile";
import { Settings } from "./models/settings";
import { Store } from "./models/store";
import { StoreSettings } from "./models/store_settings";
import { GameRating } from "./models/game_rating";
import { Category } from "./models/category";
import { Thread } from "./models/thread";
import { Answer } from "./models/answer";
import process from "node:process";
import dotenv from "dotenv";
import {FavoriteListGame } from "./models/favorite_list_games";
import mysql2 from "mysql2";
import { VerificationCode } from "./models/verification_code";
import { Metadata } from "./models/metadata";
import { ThreadCategory } from "./models/threadCategory";

dotenv.config();

const {
  JOYPAD_DB_NAME,
  JOYPAD_DB_USER,
  JOYPAD_DB_PASSWORD,
  JOYPAD_DB_HOST,
  JOYPAD_DB_PORT,
} = process.env;

if (!JOYPAD_DB_NAME || !JOYPAD_DB_USER || !JOYPAD_DB_PASSWORD || !JOYPAD_DB_HOST || !JOYPAD_DB_PORT) {
  throw new Error("Missing database environment variables");
}

export const sequelize = new Sequelize({
  database: JOYPAD_DB_NAME,
  username: JOYPAD_DB_USER,
  password: JOYPAD_DB_PASSWORD,
  host: JOYPAD_DB_HOST,
  port: Number(JOYPAD_DB_PORT),
  dialect: "mysql",
  dialectModule: mysql2,
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
});


const models = {
  User: User.initModel(sequelize),
  Profile: Profile.initModel(sequelize),
  Settings: Settings.initModel(sequelize),
  Stores: Store.initModel(sequelize),
  StoreSettings: StoreSettings.initModel(sequelize),
  GameRating: GameRating.initModel(sequelize),
  Categories: Category.initModel(sequelize),
  Thread: Thread.initModel(sequelize),
  Answers: Answer.initModel(sequelize),
  FavoriteListGame: FavoriteListGame.initModel(sequelize),
  VerificationCode: VerificationCode.initModel(sequelize),
  ThreadCategory: ThreadCategory.initModel(sequelize),
  Metadata: Metadata.initModel(sequelize),
};

// setup associations
User.associate();
Profile.associate();
Settings.associate();
StoreSettings.associate();
Category.associate();
GameRating.associate();
Thread.associate();
Answer.associate();
FavoriteListGame.associate();
VerificationCode.associate();
ThreadCategory.associate();

export default models;
