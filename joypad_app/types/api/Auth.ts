export type LoginInput = {
  email: string;
  password: string;
};

export type AuthUser = {
  id: string;
  email: string;
};

export type LoginSuccess = {
  token: string;
  user: AuthUser;
};

export type LoginErrorCode = "InvalidCredentials" | "NetworkError";

export type LoginError = {
  errorCode: LoginErrorCode;
  message: string;
};
