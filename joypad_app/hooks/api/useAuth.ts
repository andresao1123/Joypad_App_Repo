import type {
  LoginInput,
  LoginSuccess,
  RegisterInput,
  RegisterSuccess,
} from "@/types/api/Auth";
import axios from "axios";

const host = process.env.EXPO_PUBLIC_JOYPAD_API_HOST!;

export default function useAuth() {
  const login = async (input: LoginInput): Promise<LoginSuccess> => {
    // Demo Login, remove this later
    if (input.email === "demo@" && input.password === "123123") {
      return {
        token: "mock-token-123",
        user: {
          id: "1",
          email: input.email,
        },
      };
    }

    try {
      const response = await axios.post<LoginSuccess>(
        host + "/auth/login",
        input
      );

      return response.data;
    } catch (error: any) {
      throw new Error(
        error?.response?.data?.message || "Unable to sign in. Please try again."
      );
    }
  };

  const register = async (input: RegisterInput): Promise<RegisterSuccess> => {
    // Demo Register, remove this later
    if (input.email === "taken@") {
      return {
        token: "mock-token-registered-456",
        user: {
          id: "2",
          email: input.email,
        },
      };
    }

    try {
      const response = await axios.post<RegisterSuccess>(
        host + "/auth/register",
        input
      );

      return response.data;
    } catch (error: any) {
      throw new Error(
        error?.response?.data?.message ||
          "Unable to register. Please try again."
      );
    }
  };

  return { login, register };
}
