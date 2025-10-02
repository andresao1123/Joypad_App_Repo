import type {
  RegisterInput,
  RegistrationAccountInput,
  RegistrationPersonalInfoInput,
} from "@/types/api/Auth";
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

type RegistrationState = {
  accountInfo: RegistrationAccountInput | null;
  personalInfo: RegistrationPersonalInfoInput | null;
};

type RegistrationContextValue = {
  accountInfo: RegistrationAccountInput | null;
  personalInfo: RegistrationPersonalInfoInput | null;
  setAccountInfo: (data: RegistrationAccountInput) => void;
  setPersonalInfo: (data: RegistrationPersonalInfoInput) => void;
  clear: () => void;
  combine: () => RegisterInput;
};

const RegistrationContext = createContext<RegistrationContextValue | null>(
  null
);

export function RegistrationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<RegistrationState>({
    accountInfo: null,
    personalInfo: null,
  });

  const setAccountInfo = useCallback((data: RegistrationAccountInput) => {
    setState((prev) => ({ ...prev, accountInfo: data }));
  }, []);

  const setPersonalInfo = useCallback((data: RegistrationPersonalInfoInput) => {
    setState((prev) => ({ ...prev, personalInfo: data }));
  }, []);

  const clear = useCallback(() => {
    setState({ accountInfo: null, personalInfo: null });
  }, []);

  const combine = useCallback<() => RegisterInput>(() => {
    const combined: RegisterInput = {
      displayedName: state.accountInfo?.displayedName || "",
      email: state.accountInfo?.email || "",
      password: state.accountInfo?.password || "",
      birthdate: state.personalInfo?.birthdate,
      phone: state.personalInfo?.phone,
      profilePhotoUri: state.personalInfo?.profilePhotoUri,
    };

    return combined;
  }, [state]);

  const value = useMemo<RegistrationContextValue>(
    () => ({
      accountInfo: state.accountInfo,
      personalInfo: state.personalInfo,
      setAccountInfo,
      setPersonalInfo,
      clear,
      combine,
    }),
    [state, setAccountInfo, setPersonalInfo, clear, combine]
  );

  return (
    <RegistrationContext.Provider value={value}>
      {children}
    </RegistrationContext.Provider>
  );
}

export default function useRegistration() {
  const context = useContext(RegistrationContext);
  if (!context) {
    throw new Error(
      "useRegistration must be used within a RegistrationProvider"
    );
  }
  return context;
}
