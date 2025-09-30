import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { Category } from "./category";
import { User } from "./user";

export interface ThreadAttributes {
  id: number;
  category_id: number;
  creator: string;
  title: string;
  comment: string | null;
  created_at: Date;
  updated_at: Date;
}

type ThreadCreationAttributes = Optional<ThreadAttributes, "id">;

export class Thread
  extends Model<ThreadAttributes, ThreadCreationAttributes>
  implements ThreadAttributes
{
  public id!: number;
  public category_id!: number;
  public creator!: string;
  public title!: string;
  public comment!: string | null;
  public created_at!: Date;
  public updated_at!: Date;
  public category!: Category;

  static initModel(sequelize: Sequelize): typeof Thread {
    Thread.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        category_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
        creator: { type: DataTypes.STRING(255), allowNull: false },
        title: { type: DataTypes.STRING(100), allowNull: false },
        comment: { type: DataTypes.TEXT, allowNull: true },
        created_at: { type: DataTypes.DATE, allowNull: false },
        updated_at: { type: DataTypes.DATE, allowNull: false },
      },
      {
        sequelize,
        tableName: "thread",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
      }
    );
    return Thread;
  }

  static associate() {
    Thread.belongsTo(User, { foreignKey: "creator" });
    Thread.belongsTo(Category, { foreignKey: "category_id" });
  }
}
