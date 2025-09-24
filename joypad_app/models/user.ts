import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface UserAttributes {
  id: string;
  username: string;
  email: string;
  created_at: Date;
  updated_at: Date;
}

type UserCreationAttributes = Optional<UserAttributes, "id">;

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public username!: string;
  public email!: string;
  public created_at!: Date;
  public updated_at!: Date;

  static initModel(sequelize: Sequelize): typeof User {
    User.init({
      id: { type: DataTypes.STRING(255), primaryKey: true },
      username: { type: DataTypes.STRING(20), allowNull: false },
      email: { type: DataTypes.STRING(255), allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    }, {
      sequelize,
      tableName: "user",
      timestamps: false,
    });
    return User;
  }
}
