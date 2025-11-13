import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { Thread } from "./thread";
import { Category } from "./category";

export interface ThreadCategoryAttributes {
  id: number;
  thread_id: number;
  category_id: number;
  created_at: number;
}

type ThreadCategoryCreationAttributes = Optional<ThreadCategoryAttributes, "id" | "created_at">;

export class ThreadCategory extends Model<ThreadCategoryAttributes, ThreadCategoryCreationAttributes>
  implements ThreadCategoryAttributes {
  declare id: number;
  declare thread_id: number;
  declare category_id: number;
  declare created_at: number;

  static initModel(sequelize: Sequelize): typeof ThreadCategory {
    ThreadCategory.init(
      {
        id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
        thread_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
        category_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
        created_at: { type: DataTypes.BIGINT, allowNull: false },
      },
      {
        sequelize,
        tableName: "thread_categories",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: false, // optional — disable if not needed
      }
    );
    return ThreadCategory;
  }

  static associate() {
    ThreadCategory.belongsTo(Thread, { foreignKey: "thread_id", as: "thread" });
    ThreadCategory.belongsTo(Category, { foreignKey: "category_id", as: "category" });
  }
}
