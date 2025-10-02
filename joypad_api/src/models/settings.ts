import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./user";

export interface SettingsAttributes {
  id: number;
  user_id: string;
  allow_notifications: boolean | null;
  dark_mode: boolean | null;
  preferred_stores: string | null;
  custom_store_notification: boolean;
  created_at: Date;
  updated_at: Date;
}

type SettingsCreationAttributes = Optional<SettingsAttributes, "id">;

export class Settings
  extends Model<SettingsAttributes, SettingsCreationAttributes>
  implements SettingsAttributes
{
  declare id: number;
  declare user_id: string;
  declare allow_notifications: boolean | null;
  declare dark_mode: boolean | null;
  declare preferred_stores: string | null;
  declare custom_store_notification: boolean;
  declare created_at: Date;
  declare updated_at: Date;
  declare user: User;

  static initModel(sequelize: Sequelize): typeof Settings {
    Settings.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: { type: DataTypes.STRING(255), allowNull: false },
        allow_notifications: { type: DataTypes.BOOLEAN, allowNull: true },
        dark_mode: { type: DataTypes.BOOLEAN, allowNull: true },
        preferred_stores: { type: DataTypes.TEXT, allowNull: true },
        custom_store_notification: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
        },
        created_at: { type: DataTypes.DATE, allowNull: false },
        updated_at: { type: DataTypes.DATE, allowNull: false },
      },
      {
        sequelize,
        tableName: "settings",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
      }
    );
    return Settings;
  }

  static associate() {
    Settings.belongsTo(User, { foreignKey: "user_id", as: "user" });
  }
}
