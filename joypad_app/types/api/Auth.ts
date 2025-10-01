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

export type RegistrationAccountInput = {
  displayedName: string;
  email: string;
  password: string;
};

export type RegistrationPersonalInfoInput = {
  birthdate: string;
  phone: string;
  profilePhotoUri?: string;
};

export type RegisterInput = RegistrationAccountInput &
  Partial<RegistrationPersonalInfoInput>;

export type RegisterSuccess = LoginSuccess;

export type RegisterErrorCode = "EmailTaken" | "NetworkError";

export type RegisterError = {
  errorCode: RegisterErrorCode;
  message: string;
};
