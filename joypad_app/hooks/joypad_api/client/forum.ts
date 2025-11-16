import { Answer } from "@/models/answer";
import { Category } from "@/models/category";
import { Thread } from "@/models/thread";
import {
  AnswersResponse,
  CategoriesResponse,
  CreateThreadInput,
  DeleteAnswerInput,
  DeleteThreadInput,
  ForumApiResponse,
  PostAnswerInput,
  RateAnswerInput,
  ThreadDetailsInput,
  ThreadResponse,
  ThreadsByCategoryInput,
  ThreadsResponse,
  UpdateAnswerInput,
  UpdateThreadInput,
} from "@/types/api/Threads";
import { authenticatedFetch } from "./auth";

async function requestForumData<T>(
  path: string,
  options: RequestInit & { body?: any } = {},
  fallbackMessage: string,
  requireData: boolean = true
): Promise<T> {
  const method = options.method ?? "GET";
  const payload = options.body ?? null;
  let bodyLog: any = undefined;
  if (payload instanceof FormData) {
    bodyLog = "[form-data]";
  } else if (payload && typeof payload === "object") {
    bodyLog = payload;
  } else {
    bodyLog = payload;
  }
  console.log("[ForumClient] request start", {
    path,
    method,
    body: bodyLog,
  });
  try {
    const response = (await authenticatedFetch(path, options)) as ForumApiResponse<T>;
    const dataLog =
      response && Array.isArray(response.data)
        ? { length: response.data.length, sample: response.data.slice(0, 1) }
        : response?.data ?? null;
    console.log("[ForumClient] request response", {
      path,
      method,
      success: response?.success ?? false,
      data: dataLog,
    });

    if (!response?.success) {
      if (response?.message) {
        throw new Error(response.message);
      }

      throw new Error(fallbackMessage);
    }

    if (!response.data && requireData) {
      throw new Error(fallbackMessage);
    }

    return response.data as T;
  } catch (error: any) {
    console.log("[ForumClient] request error", {
      path,
      method,
      body: bodyLog,
      message: error?.message ?? String(error),
    });
    throw error;
  }
}

export async function fetchCategories(): Promise<Category[]> {
  return requestForumData<Category[]>(
    "/categories/get-categories",
    {
      method: "GET",
    },
    "Unable to load categories"
  );
}

export async function fetchThreadsByCategory(
  input: ThreadsByCategoryInput
): Promise<Thread[]> {
  const url = `/threads/get-category-threads?category_id=${encodeURIComponent(
    String(input.categoryId)
  )}`;

  return requestForumData<Thread[]>(
    url,
    {
      method: "GET",
    },
    "Unable to load threads"
  );
}

export async function fetchThreadDetails(
  input: ThreadDetailsInput
): Promise<Thread> {
  const url = `/threads/get-thread?threadId=${encodeURIComponent(
    String(input.threadId)
  )}`;

  return requestForumData<Thread>(
    url,
    {
      method: "GET",
    },
    "Unable to load thread"
  );
}

export async function createThread(input: CreateThreadInput): Promise<Thread> {
  return requestForumData<Thread>(
    "/threads/create-thread",
    {
      method: "POST",
      body: {
        title: input.title,
        content: input.content,
        category: input.category,
        userId: input.userId,
      },
    },
    "Unable to create thread"
  );
}

export async function updateThread(input: UpdateThreadInput): Promise<Thread> {
  return requestForumData<Thread>(
    "/threads/edit-thread",
    {
      method: "PUT",
      body: {
        threadId: input.threadId,
        content: input.content,
      },
    },
    "Unable to update thread"
  );
}

export async function deleteThread(input: DeleteThreadInput): Promise<void> {
  await requestForumData<ThreadResponse["data"]>(
    "/threads/delete-thread",
    {
      method: "DELETE",
      body: {
        threadId: input.threadId,
      },
    },
    "Unable to delete thread",
    false
  );
}

export async function fetchThreadAnswers(threadId: number): Promise<Answer[]> {
  const url = `/answers/thread-answers?threadId=${encodeURIComponent(
    String(threadId)
  )}`;

  return requestForumData<Answer[]>(
    url,
    {
      method: "GET",
    },
    "Unable to load answers"
  );
}

export async function postAnswer(input: PostAnswerInput): Promise<Answer> {
  return requestForumData<Answer>(
    "/answers/post-answer",
    {
      method: "POST",
      body: {
        thread_id: input.thread_id,
        content: input.content,
        creator_id: input.creator_id,
        answer_id: input.answer_id ?? null,
      },
    },
    "Unable to submit answer"
  );
}

export async function updateAnswer(input: UpdateAnswerInput): Promise<Answer> {
  return requestForumData<Answer>(
    "/answers/edit-answer",
    {
      method: "PUT",
      body: {
        answerId: input.answerId,
        content: input.content,
        userId: input.userId,
      },
    },
    "Unable to edit answer"
  );
}

export async function deleteAnswer(input: DeleteAnswerInput): Promise<void> {
  await requestForumData<AnswersResponse["data"]>(
    "/answers/delete-answer",
    {
      method: "DELETE",
      body: {
        answerId: input.answerId,
        userId: input.userId,
      },
    },
    "Unable to delete answer",
    false
  );
}

export async function rateAnswer(input: RateAnswerInput): Promise<Answer> {
  return requestForumData<Answer>(
    "/answers/rate-answer",
    {
      method: "POST",
      body: {
        answerId: input.answerId,
        upVote: Boolean(input.upVote),
        downVote: Boolean(input.downVote),
      },
    },
    "Unable to rate answer"
  );
}

