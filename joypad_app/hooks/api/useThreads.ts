import {
  createThread,
  deleteAnswer,
  deleteThread,
  fetchCategories,
  fetchThreadAnswers,
  fetchThreadDetails,
  fetchThreadsByCategory,
  postAnswer,
  rateAnswer,
  updateAnswer,
  updateThread,
} from "@/hooks/joypad_api/client/forum";
import { Answer } from "@/models/answer";
import { Category } from "@/models/category";
import { Thread } from "@/models/thread";
import {
  CreateThreadInput,
  DeleteAnswerInput,
  DeleteThreadInput,
  PostAnswerInput,
  RateAnswerInput,
  UpdateAnswerInput,
  UpdateThreadInput,
} from "@/types/api/Threads";
import {
  UseMutationOptions,
  UseQueryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

const THREAD_KEYS = {
  categories: ["threads", "categories"] as const,
  threadsByCategory: (categoryId?: number) =>
    ["threads", "category", categoryId] as const,
  threadDetails: (threadId?: number) =>
    ["threads", "detail", threadId] as const,
  threadAnswers: (threadId?: number) =>
    ["threads", "answers", threadId] as const,
};

type CategoriesQueryOptions = Omit<
  UseQueryOptions<Category[], Error>,
  "queryKey" | "queryFn"
>;

export function useCategoriesQuery(options?: CategoriesQueryOptions) {
  const {
    onSuccess: userOnSuccess,
    onError: userOnError,
    ...restOptions
  } = options ?? {};

  return useQuery({
    queryKey: THREAD_KEYS.categories,
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 5,
    ...restOptions,
    onSuccess: (data) => {
      console.log("[useThreads] categories fetched", { count: data.length });
      userOnSuccess?.(data);
    },
    onError: (error) => {
      console.log("[useThreads] categories error", {
        message: error.message,
      });
      userOnError?.(error);
    },
  });
}

type ThreadsQueryOptions = Omit<
  UseQueryOptions<Thread[], Error>,
  "queryKey" | "queryFn" | "enabled"
>;

export function useThreadsByCategoryQuery(
  categoryId?: number,
  options?: ThreadsQueryOptions
) {
  const {
    onSuccess: userOnSuccess,
    onError: userOnError,
    enabled,
    ...rest
  } = options ?? {};

  return useQuery({
    queryKey: THREAD_KEYS.threadsByCategory(categoryId),
    queryFn: () => fetchThreadsByCategory({ categoryId: categoryId as number }),
    enabled: enabled ?? typeof categoryId === "number",
    staleTime: 1000 * 30,
    ...rest,
    onSuccess: (data) => {
      console.log("[useThreads] threads fetched", {
        categoryId,
        count: data.length,
      });
      userOnSuccess?.(data);
    },
    onError: (error) => {
      console.log("[useThreads] threads error", {
        categoryId,
        message: error.message,
      });
      userOnError?.(error);
    },
  });
}

type ThreadDetailsQueryOptions = Omit<
  UseQueryOptions<Thread, Error>,
  "queryKey" | "queryFn" | "enabled"
>;

export function useThreadDetailsQuery(
  threadId?: number,
  options?: ThreadDetailsQueryOptions
) {
  const {
    onSuccess: userOnSuccess,
    onError: userOnError,
    enabled,
    ...rest
  } = options ?? {};

  return useQuery({
    queryKey: THREAD_KEYS.threadDetails(threadId),
    queryFn: () =>
      fetchThreadDetails({
        threadId: threadId as number,
      }),
    enabled: enabled ?? typeof threadId === "number",
    staleTime: 1000 * 30,
    ...rest,
    onSuccess: (data) => {
      console.log("[useThreads] thread details fetched", {
        threadId: data.id,
      });
      userOnSuccess?.(data);
    },
    onError: (error) => {
      console.log("[useThreads] thread details error", {
        threadId,
        message: error.message,
      });
      userOnError?.(error);
    },
  });
}

type ThreadAnswersQueryOptions = Omit<
  UseQueryOptions<Answer[], Error>,
  "queryKey" | "queryFn" | "enabled"
>;

export function useThreadAnswersQuery(
  threadId?: number,
  options?: ThreadAnswersQueryOptions
) {
  const {
    onSuccess: userOnSuccess,
    onError: userOnError,
    enabled,
    ...rest
  } = options ?? {};

  return useQuery({
    queryKey: THREAD_KEYS.threadAnswers(threadId),
    queryFn: () => fetchThreadAnswers(threadId as number),
    enabled: enabled ?? typeof threadId === "number",
    staleTime: 1000 * 15,
    ...rest,
    onSuccess: (data) => {
      console.log("[useThreads] answers fetched", {
        threadId,
        count: data.length,
      });
      userOnSuccess?.(data);
    },
    onError: (error) => {
      console.log("[useThreads] answers error", {
        threadId,
        message: error.message,
      });
      userOnError?.(error);
    },
  });
}

type CreateThreadMutationOptions = UseMutationOptions<
  Thread,
  Error,
  CreateThreadInput
>;

export function useCreateThreadMutation(options?: CreateThreadMutationOptions) {
  const queryClient = useQueryClient();

  const {
    onSuccess: userOnSuccess,
    onError: userOnError,
    onMutate: userOnMutate,
    ...restOptions
  } = options ?? {};

  return useMutation({
    mutationFn: createThread,
    ...restOptions,
    onMutate: async (variables) => {
      console.log("[useThreads] createThread mutate", {
        title: variables.title,
        category: variables.category,
      });
      if (userOnMutate) {
        return await userOnMutate(variables);
      }
      return undefined;
    },
    onSuccess: async (createdThread, variables, context) => {
      console.log("[useThreads] createThread success", {
        threadId: createdThread.id,
        categoryId: createdThread.categories?.[0]?.id ?? variables.category,
      });
      await queryClient.invalidateQueries({
        queryKey: THREAD_KEYS.categories,
      });

      const categoryIdentifier =
        typeof variables.category === "number"
          ? variables.category
          : createdThread.categories?.[0]?.id;

      if (categoryIdentifier) {
        await queryClient.invalidateQueries({
          queryKey: THREAD_KEYS.threadsByCategory(categoryIdentifier),
        });
      }

      userOnSuccess?.(createdThread, variables, context);
    },
    onError: (error, variables, context) => {
      console.log("[useThreads] createThread error", {
        message: error.message,
        category: variables.category,
      });
      userOnError?.(error, variables, context);
    },
  });
}

type UpdateThreadMutationOptions = UseMutationOptions<
  Thread,
  Error,
  UpdateThreadInput
>;

export function useUpdateThreadMutation(options?: UpdateThreadMutationOptions) {
  const queryClient = useQueryClient();

  const {
    onSuccess: userOnSuccess,
    onError: userOnError,
    onMutate: userOnMutate,
    ...restOptions
  } = options ?? {};

  return useMutation({
    mutationFn: updateThread,
    ...restOptions,
    onMutate: async (variables) => {
      console.log("[useThreads] updateThread mutate", {
        threadId: variables.threadId,
      });
      if (userOnMutate) {
        return await userOnMutate(variables);
      }
      return undefined;
    },
    onSuccess: async (updatedThread, variables, context) => {
      console.log("[useThreads] updateThread success", {
        threadId: updatedThread.id,
      });
      await queryClient.invalidateQueries({
        queryKey: THREAD_KEYS.threadDetails(variables.threadId),
      });

      if (updatedThread.categories && updatedThread.categories.length > 0) {
        const categoryId = updatedThread.categories[0]?.id;

        if (categoryId) {
          await queryClient.invalidateQueries({
            queryKey: THREAD_KEYS.threadsByCategory(categoryId),
          });
        }
      }

      userOnSuccess?.(updatedThread, variables, context);
    },
    onError: (error, variables, context) => {
      console.log("[useThreads] updateThread error", {
        threadId: variables.threadId,
        message: error.message,
      });
      userOnError?.(error, variables, context);
    },
  });
}

type DeleteThreadMutationOptions = UseMutationOptions<
  void,
  Error,
  DeleteThreadInput
>;

export function useDeleteThreadMutation(options?: DeleteThreadMutationOptions) {
  const queryClient = useQueryClient();

  const {
    onSuccess: userOnSuccess,
    onError: userOnError,
    onMutate: userOnMutate,
    ...restOptions
  } = options ?? {};

  return useMutation({
    mutationFn: deleteThread,
    ...restOptions,
    onMutate: async (variables) => {
      console.log("[useThreads] deleteThread mutate", {
        threadId: variables.threadId,
      });
      if (userOnMutate) {
        return await userOnMutate(variables);
      }
      return undefined;
    },
    onSuccess: async (_result, variables, context) => {
      console.log("[useThreads] deleteThread success", {
        threadId: variables.threadId,
      });
      await queryClient.invalidateQueries({
        queryKey: THREAD_KEYS.threadDetails(variables.threadId),
      });

      await queryClient.invalidateQueries({
        predicate: (query) => {
          return (
            Array.isArray(query.queryKey) && query.queryKey[0] === "threads"
          );
        },
      });

      userOnSuccess?.(_result, variables, context);
    },
    onError: (error, variables, context) => {
      console.log("[useThreads] deleteThread error", {
        threadId: variables.threadId,
        message: error.message,
      });
      userOnError?.(error, variables, context);
    },
  });
}

type PostAnswerMutationOptions = UseMutationOptions<
  Answer,
  Error,
  PostAnswerInput
>;

export function usePostAnswerMutation(options?: PostAnswerMutationOptions) {
  const queryClient = useQueryClient();

  const {
    onSuccess: userOnSuccess,
    onError: userOnError,
    onMutate: userOnMutate,
    ...restOptions
  } = options ?? {};

  return useMutation({
    mutationFn: postAnswer,
    ...restOptions,
    onMutate: async (variables) => {
      console.log("[useThreads] postAnswer mutate", {
        threadId: variables.thread_id,
        parentId: variables.answer_id ?? null,
      });
      if (userOnMutate) {
        return await userOnMutate(variables);
      }
      return undefined;
    },
    onSuccess: async (createdAnswer, variables, context) => {
      console.log("[useThreads] postAnswer success", {
        threadId: createdAnswer.thread_id,
        answerId: createdAnswer.id,
      });
      await queryClient.invalidateQueries({
        queryKey: THREAD_KEYS.threadAnswers(variables.thread_id),
      });

      userOnSuccess?.(createdAnswer, variables, context);
    },
    onError: (error, variables, context) => {
      console.log("[useThreads] postAnswer error", {
        threadId: variables.thread_id,
        message: error.message,
      });
      userOnError?.(error, variables, context);
    },
  });
}

type UpdateAnswerMutationOptions = UseMutationOptions<
  Answer,
  Error,
  UpdateAnswerInput
>;

export function useUpdateAnswerMutation(options?: UpdateAnswerMutationOptions) {
  const queryClient = useQueryClient();

  const {
    onSuccess: userOnSuccess,
    onError: userOnError,
    onMutate: userOnMutate,
    ...restOptions
  } = options ?? {};

  return useMutation({
    mutationFn: updateAnswer,
    ...restOptions,
    onMutate: async (variables) => {
      console.log("[useThreads] updateAnswer mutate", {
        answerId: variables.answerId,
      });
      if (userOnMutate) {
        return await userOnMutate(variables);
      }
      return undefined;
    },
    onSuccess: async (updatedAnswer, variables, context) => {
      console.log("[useThreads] updateAnswer success", {
        answerId: updatedAnswer.id,
        threadId: updatedAnswer.thread_id,
      });
      await queryClient.invalidateQueries({
        queryKey: THREAD_KEYS.threadAnswers(
          updatedAnswer.thread_id ?? undefined
        ),
      });

      userOnSuccess?.(updatedAnswer, variables, context);
    },
    onError: (error, variables, context) => {
      console.log("[useThreads] updateAnswer error", {
        answerId: variables.answerId,
        message: error.message,
      });
      userOnError?.(error, variables, context);
    },
  });
}

type DeleteAnswerMutationOptions = UseMutationOptions<
  void,
  Error,
  DeleteAnswerInput & { threadId: number }
>;

export function useDeleteAnswerMutation(options?: DeleteAnswerMutationOptions) {
  const queryClient = useQueryClient();

  const {
    onSuccess: userOnSuccess,
    onError: userOnError,
    onMutate: userOnMutate,
    ...restOptions
  } = options ?? {};

  return useMutation({
    mutationFn: (variables) =>
      deleteAnswer({
        answerId: variables.answerId,
        userId: variables.userId,
      }),
    ...restOptions,
    onMutate: async (variables) => {
      console.log("[useThreads] deleteAnswer mutate", {
        answerId: variables.answerId,
        threadId: variables.threadId,
      });
      if (userOnMutate) {
        return await userOnMutate(variables);
      }
      return undefined;
    },
    onSuccess: async (_result, variables, context) => {
      console.log("[useThreads] deleteAnswer success", {
        answerId: variables.answerId,
        threadId: variables.threadId,
      });
      await queryClient.invalidateQueries({
        queryKey: THREAD_KEYS.threadAnswers(variables.threadId),
      });

      userOnSuccess?.(_result, variables, context);
    },
    onError: (error, variables, context) => {
      console.log("[useThreads] deleteAnswer error", {
        answerId: variables.answerId,
        message: error.message,
      });
      userOnError?.(error, variables, context);
    },
  });
}

type RateAnswerMutationOptions = UseMutationOptions<
  Answer,
  Error,
  RateAnswerInput & { threadId: number }
>;

export function useRateAnswerMutation(options?: RateAnswerMutationOptions) {
  const queryClient = useQueryClient();

  const {
    onSuccess: userOnSuccess,
    onError: userOnError,
    onMutate: userOnMutate,
    ...restOptions
  } = options ?? {};

  return useMutation({
    mutationFn: rateAnswer,
    ...restOptions,
    onMutate: async (variables) => {
      console.log("[useThreads] rateAnswer mutate", {
        answerId: variables.answerId,
        threadId: variables.threadId,
        direction: variables.upVote
          ? "up"
          : variables.downVote
          ? "down"
          : "none",
      });
      if (userOnMutate) {
        return await userOnMutate(variables);
      }
      return undefined;
    },
    onSuccess: async (ratedAnswer, variables, context) => {
      console.log("[useThreads] rateAnswer success", {
        answerId: ratedAnswer.id,
        threadId: variables.threadId,
        upVotes: ratedAnswer.up_votes,
        downVotes: ratedAnswer.down_votes,
      });
      await queryClient.invalidateQueries({
        queryKey: THREAD_KEYS.threadAnswers(variables.threadId),
      });

      userOnSuccess?.(ratedAnswer, variables, context);
    },
    onError: (error, variables, context) => {
      console.log("[useThreads] rateAnswer error", {
        answerId: variables.answerId,
        message: error.message,
      });
      userOnError?.(error, variables, context);
    },
  });
}
