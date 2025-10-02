import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./user";
import { WishlistGame } from "./wishlist_game";

export interface WishlistAttributes {
  id: number;
  user_id: string;
  created_at: Date;
  updated_at: Date;
}

type WishlistCreationAttributes = Optional<WishlistAttributes, "id">;

export class Wishlist
  extends Model<WishlistAttributes, WishlistCreationAttributes>
  implements WishlistAttributes
{
  declare id: number;
  declare user_id: string;
  declare created_at: Date;
  declare updated_at: Date;

  declare games: WishlistGame[];
  declare user: User;

  static initModel(sequelize: Sequelize): typeof Wishlist {
    Wishlist.init(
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
        tableName: "wishlist",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
      }
    );
    return Wishlist;
  }

  static associate(models: {
    WishlistGame: typeof WishlistGame;
    User: typeof User;
  }) {
    Wishlist.hasMany(models.WishlistGame, {
      foreignKey: "wishlist_id",
      as: "games",
    });
    Wishlist.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  }
}
