import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface StoresAttributes {
  id: number;
  name: string;
  domain: string;
  logo_url: string;
}

type StoresCreationAttributes = Optional<StoresAttributes, "id">;

export class Stores extends Model<StoresAttributes, StoresCreationAttributes> implements StoresAttributes {
  public id!: number;
  public name!: string;
  public domain!: string;
  public logo_url!: string;

  static initModel(sequelize: Sequelize): typeof Stores {
    Stores.init({
      id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(255), allowNull: false },
      domain: { type: DataTypes.TEXT, allowNull: false },
      logo_url: { type: DataTypes.TEXT, allowNull: false },
    }, {
      sequelize,
      tableName: "stores",
      timestamps: false,
    });
    return Stores;
  }
}
