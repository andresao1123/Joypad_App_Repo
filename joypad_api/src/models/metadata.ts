import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface MetadataAttributes {
  id: number;
  name: string;
  domain: string;
  lastUpdate: Date;
}

type MetadataCreationAttributes = Optional<MetadataAttributes, "id">;

export class Metadata
  extends Model<MetadataAttributes, MetadataCreationAttributes>
  implements MetadataAttributes
{
  declare id: number;
  declare name: string;
  declare domain: string;
  declare lastUpdate: Date;

  static initModel(sequelize: Sequelize): typeof Metadata {
    Metadata.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING(45),
          allowNull: false,
        },
        domain: {
          type: DataTypes.STRING(45),
          allowNull: false,
        },
        lastUpdate: {
          type: DataTypes.DATE,
          allowNull: false,
        },
      },
      {
        sequelize,
        tableName: "metadata",
        timestamps: false,
      }
    );
    return Metadata;
  }
}
