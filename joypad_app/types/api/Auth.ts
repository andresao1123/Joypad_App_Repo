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

export type RegisterInput = {
  displayedName: string;
  email: string;
  password: string;
};

export type RegisterSuccess = LoginSuccess;

export type RegisterErrorCode = "EmailTaken" | "NetworkError";

export type RegisterError = {
  errorCode: RegisterErrorCode;
  message: string;
};
