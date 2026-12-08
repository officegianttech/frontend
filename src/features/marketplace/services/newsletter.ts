import axios from "axios";
import { getApiMessage } from "@/shared/lib/api-message";
import { api } from "@/shared/lib/api";
import type { ApiSuccess } from "@/shared/types/api";

type SubscribeNewsletterResult = {
  id: string;
};

export async function subscribeNewsletter(email: string) {
  const { data } = await api.post<ApiSuccess<SubscribeNewsletterResult>>(
    "/newsletter",
    { email },
  );
  return data.data;
}

export function getNewsletterErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return getApiMessage(
      error.response?.data,
      "We couldn't subscribe that just now. Try again.",
    );
  }
  return "We couldn't subscribe that just now. Try again.";
}
