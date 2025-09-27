import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./user";

export interface WishlistAttributes {
  id: number;
  user_id: string;
  game_id: string;
  game_name: string;
  game_logo_url: string;
  stores_id: string;
  created_at: Date;
}

type WishlistCreationAttributes = Optional<WishlistAttributes, "id">;

export class Wishlist extends Model<WishlistAttributes, WishlistCreationAttributes> implements WishlistAttributes {
  public id!: number;
  public user_id!: string;
  public game_id!: string;
  public game_name!: string;
  public game_logo_url!: string;
  public stores_id!: string;
  public created_at!: Date;

  static initModel(sequelize: Sequelize): typeof Wishlist {
    Wishlist.init({
      id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      user_id: { type: DataTypes.STRING(255), allowNull: false },
      game_id: { type: DataTypes.TEXT, allowNull: false },
      game_name: { type: DataTypes.TEXT, allowNull: false },
      game_logo_url: { type: DataTypes.TEXT, allowNull: false },
      stores_id: { type: DataTypes.TEXT, allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
    }, {
      sequelize,
      tableName: "wishlist",
      timestamps: false,
    });
    return Wishlist;
  }

  static associate() {
    Wishlist.belongsTo(User, { foreignKey: "user_id" });
  }
}
