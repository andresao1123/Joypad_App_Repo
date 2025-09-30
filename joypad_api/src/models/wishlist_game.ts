import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { Wishlist } from "./wishlist";

export interface WishlistGameAttributes {
  id: number;
  wishlist_id: number;
  game_id: string;
  game_name: string;
  game_logo_url: string;
  stores_id: string;
  created_at: Date;
}

type WishlistGameCreationAttributes = Optional<WishlistGameAttributes, "id">;

export class WishlistGame
  extends Model<WishlistGameAttributes, WishlistGameCreationAttributes>
  implements WishlistGameAttributes
{
  public id!: number;
  public wishlist_id!: number;
  public game_id!: string;
  public game_name!: string;
  public game_logo_url!: string;
  public stores_id!: string;
  public created_at!: Date;
  public wishlist!: Wishlist;
  

  static initModel(sequelize: Sequelize): typeof WishlistGame {
    WishlistGame.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        wishlist_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
        game_id: { type: DataTypes.STRING, allowNull: false },
        game_name: { type: DataTypes.STRING, allowNull: false },
        game_logo_url: { type: DataTypes.STRING, allowNull: false },
        stores_id: { type: DataTypes.STRING, allowNull: false },
        created_at: { type: DataTypes.DATE, allowNull: false },
      },
      {
        sequelize,
        tableName: "wishlist_game",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
      }
    );
    return WishlistGame;
  }

  static associate(models: { Wishlist: typeof Wishlist }) {
  WishlistGame.belongsTo(models.Wishlist, { foreignKey: "wishlist_id" });
}
}
