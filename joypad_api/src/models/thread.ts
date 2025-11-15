import {
  BelongsToManyAddAssociationMixin,
  BelongsToManyAddAssociationsMixin,
  BelongsToManyGetAssociationsMixin,
  BelongsToManySetAssociationsMixin,
  DataTypes,
  Model,
  Optional,
  Sequelize,
} from "sequelize";
import { Category } from "./category";
import { User } from "./user";
import { ThreadCategory } from "./threadCategory";

export interface ThreadAttributes {
  id: number;
  creator_id: string;
  title: string;
  comment: string | null;
  created_at: Date;
  updated_at: Date;
}

type ThreadCreationAttributes = Optional<
  ThreadAttributes,
  "id" | "created_at" | "updated_at"
>;

export class Thread
  extends Model<ThreadAttributes, ThreadCreationAttributes>
  implements ThreadAttributes
{
  declare id: number;
  declare creator_id: string;
  declare title: string;
  declare comment: string | null;
  declare created_at: Date;
  declare updated_at: Date;
  declare category: Category;
  declare creator: User;

  declare addCategory: BelongsToManyAddAssociationMixin<Category, number>;
  declare addCategories: BelongsToManyAddAssociationsMixin<Category, number>;
  declare getCategories: BelongsToManyGetAssociationsMixin<Category>;
  declare setCategories: BelongsToManySetAssociationsMixin<Category, number>;

  static initModel(sequelize: Sequelize): typeof Thread {
    Thread.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        creator_id: { type: DataTypes.STRING(255), allowNull: false },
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
    Thread.belongsTo(User, { foreignKey: "creator_id", as: "creator" });
    Thread.belongsToMany(Category, {
      through: ThreadCategory,
      foreignKey: "thread_id",
      otherKey: "category_id",
      as: "categories",
    });
  }
}
