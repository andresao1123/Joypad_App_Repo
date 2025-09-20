import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface CategoriesAttributes {
  id: number;
  name: string;
  created_at: number;
}

type CategoriesCreationAttributes = Optional<CategoriesAttributes, "id">;

export class Categories extends Model<CategoriesAttributes, CategoriesCreationAttributes> implements CategoriesAttributes {
  public id!: number;
  public name!: string;
  public created_at!: number;

  static initModel(sequelize: Sequelize): typeof Categories {
    Categories.init({
      id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(100), allowNull: false },
      created_at: { type: DataTypes.BIGINT, allowNull: false },
    }, {
      sequelize,
      tableName: "categories",
      timestamps: false,
    });
    return Categories;
  }
}
