import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { ThreadCategory } from "./ThreadCategory ";
import { Thread } from "./thread";

export interface CategoriesAttributes {
  id: number;
  name: string;
  created_at: number;
}

type CategoriesCreationAttributes = Optional<
  CategoriesAttributes,
  "id" | "created_at"
>;

export class Category
  extends Model<CategoriesAttributes, CategoriesCreationAttributes>
  implements CategoriesAttributes
{
  declare id: number;
  declare name: string;
  declare created_at: number;

  static initModel(sequelize: Sequelize): typeof Category {
    Category.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        name: { type: DataTypes.STRING(100), allowNull: false },
        created_at: { type: DataTypes.BIGINT, allowNull: false },
      },
      {
        sequelize,
        tableName: "categories",
        timestamps: true,
        createdAt: "created_at",
      }
    );
    return Category;
  }
  static associate() {
    Category.belongsToMany(Thread, {
      through: ThreadCategory,
      foreignKey: "category_id",
      otherKey: "thread_id",
      as: "threads",
    });
  }
}
