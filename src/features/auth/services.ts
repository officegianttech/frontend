import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { getApiMessage } from "@/shared/lib/api-message";
import { api } from "@/shared/lib/api";
import type {
  AuthResponse,
  CreateIndividualAccountInput,
  CurrentSession,
  CurrentSessionData,
  LoginInput,
} from "@/features/auth/types";
import type { ApiSuccess } from "@/shared/types/api";

export const sessionQueryKey = ["auth", "session"] as const;

export const EMAIL_UNVERIFIED_CODE = "EMAIL_UNVERIFIED";

export function getAuthErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return getApiMessage(error.response?.data, fallback);
  }
  return fallback;
}

export function isEmailUnverifiedError(error: unknown) {
  if (!axios.isAxiosError<{ details?: { code?: string } }>(error)) {
    return false;
  }
  return (
    error.response?.status === 403 &&
    error.response.data?.details?.code === EMAIL_UNVERIFIED_CODE
  );
}

export function useCreateIndividualAccount() {
  return useMutation({
    mutationFn: async (input: CreateIndividualAccountInput) => {
      const { data } = await api.post<AuthResponse>(
        "/auth/register/individual",
        input,
      );
      return data;
    },
  });
}

export function useLogin() {
  return useMutation({
    mutationFn: async (input: LoginInput) => {
      const { data } = await api.post<AuthResponse>("/auth/login", input);
      return data;
    },
  });
}

export function useCurrentSession() {
  return useQuery({
    queryKey: sessionQueryKey,
    retry: false,
    staleTime: 60_000,
    queryFn: async () => {
      try {
        const { data } = await api.get<CurrentSession>("/auth/me");
        return data.data satisfies CurrentSessionData;
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          return null;
        }
        throw error;
      }
    },
  });
}

export function useConfirmEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (token: string) => {
      const { data } = await api.post<ApiSuccess<{ emailVerified: boolean }>>(
        "/auth/confirm-email",
        { token },
      );
      return data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: sessionQueryKey });
    },
  });
}

export function useResendEmailConfirmation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<
        ApiSuccess<{ emailVerified: boolean; sent: boolean }>
      >("/auth/confirm-email/resend");
      return data;
    },
    onSuccess: async (response) => {
      if (response.data.emailVerified) {
        await queryClient.invalidateQueries({ queryKey: sessionQueryKey });
      }
    },
  });
}

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: async (email: string) => {
      const { data } = await api.post<ApiSuccess<{ sent: boolean }>>(
        "/auth/password/forgot",
        { email },
      );
      return data;
    },
  });
}

export function useVerifyPasswordResetCode() {
  return useMutation({
    mutationFn: async (input: { email: string; code: string }) => {
      const { data } = await api.post<
        ApiSuccess<{ resetToken: string; expiresAt: string }>
      >("/auth/password/verify", input);
      return data;
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: async (input: { resetToken: string; password: string }) => {
      const { data } = await api.post<ApiSuccess<null>>(
        "/auth/password/reset",
        input,
      );
      return data;
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<ApiSuccess<null>>("/auth/logout");
      return data;
    },
    onSuccess: () => {
      queryClient.setQueryData(sessionQueryKey, null);
    },
  });
}

export function hasActiveCorporateMembership(
  session: CurrentSessionData | null | undefined,
) {
  if (!session?.corporate) return false;
  return session.memberships.some(
    (membership) =>
      membership.orgType === "corporate" && membership.status === "active",
  );
}
