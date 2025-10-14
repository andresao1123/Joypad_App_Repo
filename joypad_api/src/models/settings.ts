import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./user";

export interface SettingsAttributes {
  id: number;
  user_id: string;
  allow_notifications: boolean | null;
  dark_mode: boolean | null;
  preferred_stores: string | null;
  custom_store_notification: boolean;
  otp_on: boolean;
  saved_devices: string | null;
  created_at: Date;
  updated_at: Date;
}

type SettingsCreationAttributes = Optional<
  SettingsAttributes,
  | "id"
  | "custom_store_notification"
  | "otp_on"
  | "created_at"
  | "updated_at"
  | "allow_notifications"
  | "dark_mode"
  | "preferred_stores"
  | "saved_devices"
>;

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
  declare otp_on: boolean;
  declare saved_devices: string | null;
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
        allow_notifications: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        dark_mode: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        preferred_stores: {
          type: DataTypes.TEXT,
          allowNull: true,
          defaultValue: null,
        },
        custom_store_notification: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        otp_on: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        saved_devices: {
          type: DataTypes.TEXT,
          allowNull: true,
          defaultValue: null,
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
