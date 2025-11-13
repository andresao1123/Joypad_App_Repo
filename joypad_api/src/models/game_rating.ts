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

type GameRatingCreationAttributes = Optional<GameRatingAttributes, "id" | "created_at" | "updated_at">;

export class GameRating
  extends Model<GameRatingAttributes, GameRatingCreationAttributes>
  implements GameRatingAttributes
{
  declare id: number;
  declare user_id: string;
  declare game_id: string;
  declare star_rate: number;
  declare comment: string;
  declare created_at: Date;
  declare updated_at: Date;
  declare user: User;

  static initModel(sequelize: Sequelize): typeof GameRating {
    GameRating.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: { type: DataTypes.STRING(255), allowNull: false },
        game_id: { type: DataTypes.TEXT, allowNull: false },
        star_rate: { type: DataTypes.INTEGER, allowNull: false },
        comment: { type: DataTypes.TEXT, allowNull: false },
        created_at: { type: DataTypes.DATE, allowNull: false },
        updated_at: { type: DataTypes.DATE, allowNull: false },
      },
      {
        sequelize,
        tableName: "game_rating",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
      }
    );
    return GameRating;
  }

  static associate() {
    GameRating.belongsTo(User, { foreignKey: "user_id", as: "user" });
  }
}
