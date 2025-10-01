import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { Store } from "./store";
import { Settings } from "./settings";

export interface StoreSettingsAttributes {
  id: number;
  store_id: number;
  settings_id: number;
  created_at: Date;
}

type StoreSettingsCreationAttributes = Optional<StoreSettingsAttributes, "id">;

export class StoreSettings
  extends Model<StoreSettingsAttributes, StoreSettingsCreationAttributes>
  implements StoreSettingsAttributes
{
  declare id: number;
  declare store_id: number;
  declare settings_id: number;
  declare created_at: Date;
  declare store: Store;
  declare settings: Settings;

  static initModel(sequelize: Sequelize): typeof StoreSettings {
    StoreSettings.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        store_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
        settings_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
        created_at: { type: DataTypes.DATE, allowNull: false },
      },
      {
        sequelize,
        tableName: "store_settings",
        timestamps: true,
        createdAt: "created_at",
      }
    );
    return StoreSettings;
  }

  static associate() {
    StoreSettings.belongsTo(Store, { foreignKey: "store_id", as: "store" });
    StoreSettings.belongsTo(Settings, { foreignKey: "settings_id", as: "settings" });
  }
}
