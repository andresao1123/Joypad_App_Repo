import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { Profile } from "./profile";
import { Settings } from "./settings";

export interface UserAttributes {
  id: string;
  email: string;
  verified: Boolean;
  profile_completed: Boolean;
  created_at: Date;
  updated_at: Date;
}

type UserCreationAttributes = Optional<UserAttributes, "id">;

export class User
  extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes
{
  declare  id: string;
  declare  email: string;
  declare  created_at: Date;
  declare  updated_at: Date;
  declare  verified: Boolean;
  declare  profile_completed: Boolean;
  declare  profile: Profile;
  declare  settings: Settings;

  static initModel(sequelize: Sequelize): typeof User {
    User.init(
      {
        id: { type: DataTypes.STRING(255), primaryKey: true },
        email: { type: DataTypes.STRING(255), allowNull: false },
        verified: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        profile_completed: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        created_at: { type: DataTypes.DATE, allowNull: false },
        updated_at: { type: DataTypes.DATE, allowNull: false },
      },
      {
        sequelize,
        tableName: "user",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
      }
    );
    return User;
  }
  static associate() {
    User.hasOne(Profile, { foreignKey: "user_id", as: "profile" });
    User.hasOne(Settings, { foreignKey: "user_id", as: "settings" });
  }

}
