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
  public id!: number;
  public store_id!: number;
  public settings_id!: number;
  public created_at!: Date;
  public store!: Store;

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
    StoreSettings.belongsTo(Store, { foreignKey: "store_id" });
    StoreSettings.belongsTo(Settings, { foreignKey: "settings_id" });
  }
}
