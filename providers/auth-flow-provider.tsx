import { useToast } from "heroui-native";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

/* =========================
   TYPES
========================= */

type SessionStatus =
  | "loading"
  | "signed-out"
  | "needs-onboarding"
  | "ready";

type PendingSignup = {
  email: string;
  token: string;
  verifiedAt: string;
};

type AccountStatus = {
  isAuthenticated: boolean;
  email?: string;
  name?: string | null;
  image?: string | null;
  profileCompleted: boolean;
};

type AuthFlowContextValue = {
  sessionStatus: SessionStatus;
  accountStatus: AccountStatus | null;
  pendingSignup: PendingSignup | null;
  setPendingSignup: (value: PendingSignup | null) => void;
  refreshAccountStatus: () => Promise<void>;
  showSuccessToast: (title: string, description?: string) => void;
};

/* =========================
   CONTEXT
========================= */

const AuthFlowContext = createContext<AuthFlowContextValue | null>(null);

/* =========================
   PROVIDER
========================= */

export function AuthFlowProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const toast = useToast();

  const { data: session, isPending } = authClient.useSession();

  const [accountStatus, setAccountStatus] =
    useState<AccountStatus | null>(null);

  const [pendingSignup, setPendingSignup] =
    useState<PendingSignup | null>(null);

  const requestedRef = useRef(false);

  /* =========================
     FETCH ACCOUNT STATUS
  ========================= */

  const refreshAccountStatus = async () => {
    if (!session?.user) {
      setAccountStatus(null);
      return;
    }

    try {
      // ⏱ Timeout protection (5s)
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const status = await apiFetch<AccountStatus>(
        "/api/account/status",
        { signal: controller.signal }
      );

      clearTimeout(timeout);

      setAccountStatus(status);
    } catch (error) {
      console.error("❌ Account status fetch failed:", error);

      // ✅ SAFE FALLBACK (prevents blank screen)
      setAccountStatus({
        isAuthenticated: true,
        profileCompleted: false,
      });
    }
  };

  /* =========================
     EFFECT: LOAD ACCOUNT STATUS
  ========================= */

  useEffect(() => {
    if (isPending) return;

    // 🔴 No session
    if (!session?.user) {
      setAccountStatus(null);
      requestedRef.current = false;
      return;
    }

    // 🟡 Prevent duplicate calls
    if (requestedRef.current) return;

    requestedRef.current = true;

    refreshAccountStatus().finally(() => {
      requestedRef.current = false;
    });
  }, [isPending, session?.user]);

  /* =========================
     DERIVED SESSION STATUS
  ========================= */

  const sessionStatus: SessionStatus = useMemo(() => {
    // 🟡 Session loading
    if (isPending) return "loading";

    // 🔴 Not logged in
    if (!session?.user) return "signed-out";

    // 🟡 Waiting for account data
    if (!accountStatus) return "loading";

    // 🔵 Needs onboarding
    if (!accountStatus.profileCompleted)
      return "needs-onboarding";

    // 🟢 Fully ready
    return "ready";
  }, [isPending, session?.user, accountStatus]);

  /* =========================
     CONTEXT VALUE
  ========================= */

  const value = useMemo<AuthFlowContextValue>(
    () => ({
      sessionStatus,
      accountStatus,
      pendingSignup,
      setPendingSignup,
      refreshAccountStatus,

      showSuccessToast: (title, description) => {
        toast.toast.show({
          label: title,
          description,
          variant: "success",
        });
      },
    }),
    [sessionStatus, accountStatus, pendingSignup, toast]
  );

  return (
    <AuthFlowContext.Provider value={value}>
      {children}
    </AuthFlowContext.Provider>
  );
}

/* =========================
   HOOK
========================= */

export function useAuthFlow() {
  const context = useContext(AuthFlowContext);

  if (!context) {
    throw new Error(
      "useAuthFlow must be used within AuthFlowProvider"
    );
  }

  return context;
}
