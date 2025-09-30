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
  public id!: number;
  public user_id!: string;
  public allow_notifications!: boolean | null;
  public dark_mode!: boolean | null;
  public preferred_stores!: string | null;
  public custom_store_notification!: boolean;
  public created_at!: Date;
  public updated_at!: Date;
  public user!: User;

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
    Settings.belongsTo(User, { foreignKey: "user_id" });
  }
}
