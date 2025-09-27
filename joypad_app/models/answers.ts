import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { Thread } from "./thread";
import { User } from "./user";

export interface AnswersAttributes {
  id: number;
  answer_id: number | null;
  thread_id: number | null;
  creator: string;
  comment: string;
  up_votes: number;
  down_votes: number;
}

type AnswersCreationAttributes = Optional<AnswersAttributes, "id">;

export class Answers extends Model<AnswersAttributes, AnswersCreationAttributes> implements AnswersAttributes {
  public id!: number;
  public answer_id!: number | null;
  public thread_id!: number | null;
  public creator!: string;
  public comment!: string;
  public up_votes!: number;
  public down_votes!: number;

  static initModel(sequelize: Sequelize): typeof Answers {
    Answers.init({
      id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
      answer_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      thread_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      creator: { type: DataTypes.STRING(255), allowNull: false },
      comment: { type: DataTypes.TEXT, allowNull: false },
      up_votes: { type: DataTypes.BIGINT, allowNull: false },
      down_votes: { type: DataTypes.BIGINT, allowNull: false },
    }, {
      sequelize,
      tableName: "answers",
      timestamps: false,
    });
    return Answers;
  }

  static associate() {
    Answers.belongsTo(User, { foreignKey: "creator" });
    Answers.belongsTo(Thread, { foreignKey: "thread_id" });
    Answers.belongsTo(Answers, { foreignKey: "answer_id", as: "parent" });
  }
}
