import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { Profile } from "./profile";

export interface UserAttributes {
  id: string;
  username: string;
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
  public id!: string;
  public username!: string;
  public email!: string;
  public created_at!: Date;
  public updated_at!: Date;
  public verified!: Boolean;
  public profile_completed!: Boolean;
  public profile!: Profile;

  static initModel(sequelize: Sequelize): typeof User {
    User.init(
      {
        id: { type: DataTypes.STRING(255), primaryKey: true },
        username: { type: DataTypes.STRING(20), allowNull: false },
        email: { type: DataTypes.STRING(255), allowNull: false },
        verified: { type: DataTypes.BOOLEAN, allowNull: false,defaultValue:false },
        profile_completed: { type: DataTypes.BOOLEAN, allowNull: false,defaultValue:false },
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
  }
}
