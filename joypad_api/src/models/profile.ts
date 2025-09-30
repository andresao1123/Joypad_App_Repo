import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./user";

export interface ProfileAttributes {
  id: number;
  user_id: string;
  first_name: string;
  last_name: string;
  birthday: Date;
  sex: string;
  profile_photo: string;
  created_at: Date;
  updated_at: Date;
}

type ProfileCreationAttributes = Optional<ProfileAttributes, "id">;

export class Profile
  extends Model<ProfileAttributes, ProfileCreationAttributes>
  implements ProfileAttributes
{
  public id!: number;
  public user_id!: string;
  public first_name!: string;
  public last_name!: string;
  public birthday!: Date;
  public sex!: string;
  public profile_photo!: string;
  public created_at!: Date;
  public updated_at!: Date;
  public user!: User;

  static initModel(sequelize: Sequelize): typeof Profile {
    Profile.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: { type: DataTypes.STRING(255), allowNull: false },
        first_name: { type: DataTypes.STRING(255), allowNull: false },
        last_name: { type: DataTypes.STRING(255), allowNull: false },
        birthday: { type: DataTypes.DATE, allowNull: false },
        sex: { type: DataTypes.STRING(255), allowNull: false },
        profile_photo: { type: DataTypes.TEXT, allowNull: false },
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
    Profile.belongsTo(User, { foreignKey: "user_id" });
  }
}
