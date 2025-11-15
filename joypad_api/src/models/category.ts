import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { Thread } from "./thread";
import { ThreadCategory } from "./threadCategory";

export interface CategoriesAttributes {
  id: number;
  name: string;
  created_at: Date;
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
  declare created_at: Date;

  static initModel(sequelize: Sequelize): typeof Category {
    Category.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        name: { type: DataTypes.STRING(100), allowNull: false },
        created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      },
      {
        sequelize,
        tableName: "categories",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: false,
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
