import { DataTypes, Model, Optional, Sequelize } from "sequelize";
import { Thread } from "./thread";
import { User } from "./user";

export interface AnswersAttributes {
  id: number;
  answer_id: number | null;
  thread_id: number | null;
  creator_id: string;
  comment: string;
  up_votes: number;
  down_votes: number;
  created_at: Date;
  updated_at: Date;
}

type AnswersCreationAttributes = Optional<
  AnswersAttributes,
  "id" | "answer_id" | "created_at" | "updated_at" | "up_votes" | "down_votes"
>;

export class Answer
  extends Model<AnswersAttributes, AnswersCreationAttributes>
  implements AnswersAttributes
{
  declare id: number;
  declare answer_id: number | null;
  declare thread_id: number | null;
  declare creator_id: string;
  declare comment: string;
  declare up_votes: number;
  declare down_votes: number;
  declare created_at: Date;
  declare updated_at: Date;
  declare thread?: Thread;
  declare parent?: Answer;
  declare replies?: Answer[];
  declare creator: User;

  static initModel(sequelize: Sequelize): typeof Answer {
    Answer.init(
      {
        id: {
          type: DataTypes.BIGINT.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        answer_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
        thread_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
        creator_id: { type: DataTypes.STRING(255), allowNull: false },
        comment: { type: DataTypes.TEXT, allowNull: false },
        up_votes: { type: DataTypes.BIGINT, allowNull: false, defaultValue: 0 },
        down_votes: { type: DataTypes.BIGINT, allowNull: false, defaultValue: 0 },
        created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      },
      {
        sequelize,
        tableName: "answers",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
      }
    );
    return Answer;
  }

  static associate() {
    Answer.belongsTo(User, { foreignKey: "creator_id", as: "creator" });
    Answer.belongsTo(Thread, { foreignKey: "thread_id", as: "thread" });
    Answer.belongsTo(Answer, { foreignKey: "answer_id", as: "parent" });
    Answer.hasMany(Answer, {
      as: "replies",
      foreignKey: "answer_id",
    });
  }
}
