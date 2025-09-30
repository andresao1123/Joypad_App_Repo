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
  created_at: Date;
  updated_at: Date;
}

type AnswersCreationAttributes = Optional<AnswersAttributes, "id">;

export class Answer
  extends Model<AnswersAttributes, AnswersCreationAttributes>
  implements AnswersAttributes
{
  public id!: number;
  public answer_id!: number | null;
  public thread_id!: number | null;
  public creator!: string;
  public comment!: string;
  public up_votes!: number;
  public down_votes!: number;
  public created_at!: Date;
  public updated_at!: Date;
  public thread?: Thread;
  public answer?: Answer;
  public user!: User;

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
        creator: { type: DataTypes.STRING(255), allowNull: false },
        comment: { type: DataTypes.TEXT, allowNull: false },
        up_votes: { type: DataTypes.BIGINT, allowNull: false },
        down_votes: { type: DataTypes.BIGINT, allowNull: false },
        created_at: { type: DataTypes.DATE, allowNull: false },
        updated_at: { type: DataTypes.DATE, allowNull: false },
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
    Answer.belongsTo(User, { foreignKey: "creator" });
    Answer.belongsTo(Thread, { foreignKey: "thread_id" });
    Answer.belongsTo(Answer, { foreignKey: "answer_id", as: "parent" });
  }
}
