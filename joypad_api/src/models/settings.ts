import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./user";

export interface SettingsAttributes {
  id: number;
  user_id: string;
  allow_notifications: boolean | null;
  dark_mode: boolean | null;
  otp_on: boolean;
  saved_devices: string | null;
  factor_sid: string | null;
  created_at: Date;
  updated_at: Date;
}

type SettingsCreationAttributes = Optional<
  SettingsAttributes,
  | "id"
  | "otp_on"
  | "created_at"
  | "updated_at"
  | "allow_notifications"
  | "dark_mode"
  | "factor_sid"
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
  declare created_at: Date;
  declare updated_at: Date;
  declare otp_on: boolean;
  declare factor_sid: string | null;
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
        otp_on: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        factor_sid: {
          type: DataTypes.STRING(255),
          allowNull: true,
          defaultValue: null,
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
