import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./user";

export interface FavoriteListGameAttributes {
  id: number;
  user_id: number;
  game_id: string;
  game_name: string;
  game_logo_url: string | null;
  created_at: Date;
}

type FavoriteListGameAttributesCreationAttributes = Optional<FavoriteListGameAttributes, "id" | "created_at">;

export class FavoriteListGame
  extends Model<FavoriteListGameAttributes, FavoriteListGameAttributesCreationAttributes>
  implements FavoriteListGameAttributes
{
  declare id: number;
  declare user_id: number;
  declare game_id: string;
  declare game_name: string;
  declare game_logo_url: string | null;
  declare created_at: Date;

  static initModel(sequelize: Sequelize): typeof FavoriteListGame {
    FavoriteListGame.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: { type: DataTypes.STRING, allowNull: false },
        game_id: { type: DataTypes.STRING, allowNull: false },
        game_name: { type: DataTypes.STRING, allowNull: false },
        game_logo_url: { type: DataTypes.STRING, allowNull: true },
        created_at: { type: DataTypes.DATE, allowNull: false },
      },
      {
        sequelize,
        tableName: "favorite_list_games",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: false,
      }
    );
    return FavoriteListGame;
  }
  static associate() { 
    FavoriteListGame.belongsTo(User, { foreignKey: "user_id", as: "user" });
  }
}
