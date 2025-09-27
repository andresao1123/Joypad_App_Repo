import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./user";

export interface GameRatingAttributes {
  id: number;
  user_id: string;
  game_id: string;
  star_rate: number;
  comment: string;
  created_at: Date;
  updated_at: Date;
}

type GameRatingCreationAttributes = Optional<GameRatingAttributes, "id">;

export class GameRating extends Model<GameRatingAttributes, GameRatingCreationAttributes> implements GameRatingAttributes {
  public id!: number;
  public user_id!: string;
  public game_id!: string;
  public star_rate!: number;
  public comment!: string;
  public created_at!: Date;
  public updated_at!: Date;

  static initModel(sequelize: Sequelize): typeof GameRating {
    GameRating.init({
      id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      user_id: { type: DataTypes.STRING(255), allowNull: false },
      game_id: { type: DataTypes.TEXT, allowNull: false },
      star_rate: { type: DataTypes.INTEGER, allowNull: false },
      comment: { type: DataTypes.TEXT, allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    }, {
      sequelize,
      tableName: "game_rating",
      timestamps: false,
    });
    return GameRating;
  }

  static associate() {
    GameRating.belongsTo(User, { foreignKey: "user_id" });
  }
}
