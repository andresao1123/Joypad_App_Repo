import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { User } from "./user";

export interface VerificationCodeAttributes {
  id: number;
  user_id: string;
  expiry: number;
  code: string;
  active: boolean;
  created_at?: Date;
}

type VerificationCodeCreationAttributes = Optional<
  VerificationCodeAttributes,
  "id"
>;

export class VerificationCode
  extends Model<VerificationCodeAttributes, VerificationCodeCreationAttributes>
  implements VerificationCodeAttributes
{
  declare id: number;
  declare user_id: string;
  declare expiry: number;
  declare code: string;
  declare active: boolean;
  declare created_at?: Date;

  declare user: User;

  static initModel(sequelize: Sequelize): typeof VerificationCode {
    VerificationCode.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        user_id: { type: DataTypes.STRING(255), allowNull: false },
        expiry: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        code: { type: DataTypes.STRING(4), allowNull: false },
        active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
        created_at: { type: DataTypes.DATE, allowNull: false },
      },
      {
        sequelize,
        tableName: "verification_code",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: false
      }
    );
    return VerificationCode;
  }

  static associate() {
    VerificationCode.belongsTo(User, { foreignKey: "user_id", as: "user" });
  }
}
