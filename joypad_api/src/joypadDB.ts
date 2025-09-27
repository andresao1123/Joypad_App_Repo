import { Sequelize } from "sequelize";
import { User } from "./models/user";
import { Profile } from "./models/profile";
import { Settings } from "./models/settings";
import { Stores } from "./models/stores";
import { StoreSettings } from "./models/store_settings";
import { GameRating } from "./models/game_rating";
import { Categories } from "./models/categories";
import { Thread } from "./models/thread";
import { Answers } from "./models/answers";
import { Wishlist } from "./models/wishlist";
import process from "node:process";
import dotenv from "dotenv";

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
  Stores: Stores.initModel(sequelize),
  StoreSettings: StoreSettings.initModel(sequelize),
  GameRating: GameRating.initModel(sequelize),
  Categories: Categories.initModel(sequelize),
  Thread: Thread.initModel(sequelize),
  Answers: Answers.initModel(sequelize),
  Wishlist: Wishlist.initModel(sequelize),
};

// setup associations
Profile.associate();
Settings.associate();
StoreSettings.associate();
GameRating.associate();
Thread.associate();
Answers.associate();
Wishlist.associate();

export default models;
