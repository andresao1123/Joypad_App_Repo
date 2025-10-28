import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { FavoriteGames } from "./favorite_games";

export interface FavoriteGamesListGameAttributes {
  id: number;
  favorite_games_list_id: number;
  game_id: string;
  game_name: string;
  game_logo_url: string;
  created_at: Date;
}

type FavoriteGamesListGameAttributesCreationAttributes = Optional<FavoriteGamesListGameAttributes, "id">;

export class FavoriteGamesListGame
  extends Model<FavoriteGamesListGameAttributes, FavoriteGamesListGameAttributesCreationAttributes>
  implements FavoriteGamesListGameAttributes
{
  declare id: number;
  declare favorite_games_list_id: number;
  declare game_id: string;
  declare game_name: string;
  declare game_logo_url: string;
  declare created_at: Date;
  declare favorite_games: FavoriteGames;

  static initModel(sequelize: Sequelize): typeof FavoriteGamesListGame {
    FavoriteGamesListGame.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        favorite_games_list_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
        game_id: { type: DataTypes.STRING, allowNull: false },
        game_name: { type: DataTypes.STRING, allowNull: false },
        game_logo_url: { type: DataTypes.STRING, allowNull: false },
        created_at: { type: DataTypes.DATE, allowNull: false },
      },
      {
        sequelize,
        tableName: "favorite_games_list_games",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
      }
    );
    return FavoriteGamesListGame;
  }

  static associate(models: { FavoriteGames: typeof FavoriteGames }) {
    FavoriteGamesListGame.belongsTo(models.FavoriteGames, { foreignKey: "favorite_games_list_id" });
  }
}
