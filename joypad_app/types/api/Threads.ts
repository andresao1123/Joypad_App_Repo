import { Answer } from "@/models/answer";
import { Category } from "@/models/category";
import { Thread } from "@/models/thread";

export interface ForumApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface CategoriesResponse extends ForumApiResponse<Category[]> {}

export interface ThreadsResponse extends ForumApiResponse<Thread[]> {}

export interface ThreadResponse extends ForumApiResponse<Thread> {}

export interface AnswersResponse extends ForumApiResponse<Answer[]> {}

export interface CreateThreadInput {
  title: string;
  content: string;
  category: number | string;
  userId: string;
}

export interface UpdateThreadInput {
  threadId: number;
  content: string;
}

export interface DeleteThreadInput {
  threadId: number;
}

export interface ThreadsByCategoryInput {
  categoryId: number;
}

export interface ThreadDetailsInput {
  threadId: number;
}

export interface PostAnswerInput {
  thread_id: number;
  content: string;
  creator_id: string;
  answer_id?: number | null;
}

export interface UpdateAnswerInput {
  answerId: number;
  content: string;
  userId: string;
}

export interface DeleteAnswerInput {
  answerId: number;
  userId: string;
}

export interface RateAnswerInput {
  answerId: number;
  upVote?: boolean;
  downVote?: boolean;
}

