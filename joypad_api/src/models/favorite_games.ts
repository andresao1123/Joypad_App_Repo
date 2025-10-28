import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./user";
import { FavoriteGamesListGame } from "./favorite_games_list_games";

export interface FavoriteGamesAttributes {
  id: number;
  user_id: string;
  created_at: Date;
  updated_at: Date;
}

type FavoriteGamesAttributesCreationAttributes = Optional<FavoriteGamesAttributes, "id">;

export class FavoriteGames
  extends Model<FavoriteGamesAttributes, FavoriteGamesAttributesCreationAttributes>
  implements FavoriteGamesAttributes
{
  declare id: number;
  declare user_id: string;
  declare created_at: Date;
  declare updated_at: Date;

  declare games: FavoriteGamesListGame[];
  declare user: User;

  static initModel(sequelize: Sequelize): typeof FavoriteGames {
    FavoriteGames.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: { type: DataTypes.STRING(255), allowNull: false },
        created_at: { type: DataTypes.DATE, allowNull: false },
        updated_at: { type: DataTypes.DATE, allowNull: false },
      },
      {
        sequelize,
        tableName: "favorite_games",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
      }
    );
    return FavoriteGames;
  }

  static associate(models: {
    FavoriteGamesListGame: typeof FavoriteGamesListGame;
    User: typeof User;
  }) {
    FavoriteGames.hasMany(models.FavoriteGamesListGame, {
      foreignKey: "favorite_games_list_games",
      as: "games",
    });
    FavoriteGames.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  }
}
