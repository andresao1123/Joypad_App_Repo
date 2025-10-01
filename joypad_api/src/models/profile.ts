import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./user";

export interface ProfileAttributes {
  id: number;
  user_id: string;
  username: string;
  birthday: Date;
  profile_photo: string;
  phone: string;
  created_at: Date;
  updated_at: Date;
}

type ProfileCreationAttributes = Optional<ProfileAttributes, "id">;

export class Profile
  extends Model<ProfileAttributes, ProfileCreationAttributes>
  implements ProfileAttributes
{
  declare id: number;
  declare user_id: string;
  declare username: string;
  declare birthday: Date;
  declare profile_photo: string;
  declare phone: string;
  declare created_at: Date;
  declare updated_at: Date;
  declare user: User;

  static initModel(sequelize: Sequelize): typeof Profile {
    Profile.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: { type: DataTypes.STRING(255), allowNull: false },
        username: { type: DataTypes.STRING(20), allowNull: false },
        birthday: { type: DataTypes.DATE, allowNull: true },
        profile_photo: { type: DataTypes.TEXT, allowNull: true },
        phone: { type: DataTypes.TEXT, allowNull: true },
        created_at: { type: DataTypes.DATE, allowNull: false },
        updated_at: { type: DataTypes.DATE, allowNull: false },
      },
      {
        sequelize,
        tableName: "profile",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
      }
    );
    return Profile;
  }

  static associate() {
    Profile.belongsTo(User, { foreignKey: "user_id", as: "user" });
  }
}
