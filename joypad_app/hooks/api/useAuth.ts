import type {
  LoginError,
  LoginInput,
  LoginSuccess,
  RegisterError,
  RegisterInput,
  RegisterSuccess,
} from "@/types/api/Auth";

type LoginResponse = {
  ok: boolean;
  data?: LoginSuccess;
  error?: LoginError;
};

type RegisterResponse = {
  ok: boolean;
  data?: RegisterSuccess;
  error?: RegisterError;
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function useAuth() {
  const login = async (input: LoginInput): Promise<LoginResponse> => {
    await delay(800);

    const shouldSimulateNetworkError = input.email === "error@";

    if (shouldSimulateNetworkError) {
      return {
        ok: false,
        error: {
          errorCode: "NetworkError",
          message: "Network error. Please try again.",
        },
      };
    }

    const isValidDemo = input.email === "demo@" && input.password === "123123";

    if (!isValidDemo) {
      return {
        ok: false,
        error: {
          errorCode: "InvalidCredentials",
          message: "Invalid email or password",
        },
      };
    }

    const success: LoginSuccess = {
      token: "mock-token-123",
      user: {
        id: "1",
        email: input.email,
      },
    };

    return { ok: true, data: success };
  };

  const register = async (input: RegisterInput): Promise<RegisterResponse> => {
    await delay(900);

    const shouldSimulateNetworkError = input.email === "error@";

    if (shouldSimulateNetworkError) {
      return {
        ok: false,
        error: {
          errorCode: "NetworkError",
          message: "Network error. Please try again.",
        },
      };
    }

    const isEmailTaken = input.email === "taken@";

    if (isEmailTaken) {
      return {
        ok: false,
        error: {
          errorCode: "EmailTaken",
          message: "Email already in use",
        },
      };
    }

    const success: RegisterSuccess = {
      token: "mock-token-registered-456",
      user: {
        id: "2",
        email: input.email,
      },
    };

    return { ok: true, data: success };
  };

  return { login, register };
}
