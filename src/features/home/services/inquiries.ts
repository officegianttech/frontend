import axios from "axios";
import { getApiMessage } from "@/shared/lib/api-message";
import { api } from "@/shared/lib/api";
import type { ApiSuccess } from "@/shared/types/api";

export const HEAR_ABOUT_US = [
  { value: "search_engine", label: "Search engine" },
  { value: "social_media", label: "Social media" },
  { value: "referral", label: "Referral" },
  { value: "email_newsletter", label: "Email newsletter" },
  { value: "other", label: "Other" },
] as const;

export type HearAboutUs = (typeof HEAR_ABOUT_US)[number]["value"];

export type CreateInquiryInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company?: string;
  hearAboutUs: HearAboutUs;
  newsletter: boolean;
};

export type CreateInquiryResult = {
  id: string;
};

type InquiryField = keyof CreateInquiryInput;

type InquiryErrorBody = {
  message?: string;
  errors?: Partial<Record<string, string[]>>;
};

export async function createInquiry(input: CreateInquiryInput) {
  const { data } = await api.post<ApiSuccess<CreateInquiryResult>>(
    "/inquiries",
    input,
  );
  return data.data;
}

export function getInquiryFieldErrors(error: unknown) {
  if (!axios.isAxiosError<InquiryErrorBody>(error)) return {};
  const fieldErrors = error.response?.data.errors;
  if (!fieldErrors) return {};

  const next: Partial<Record<InquiryField, string>> = {};
  for (const [field, messages] of Object.entries(fieldErrors)) {
    const message = messages?.find((item) => Boolean(item));
    if (message) next[field as InquiryField] = message;
  }
  return next;
}

export function getInquiryErrorMessage(error: unknown) {
  if (axios.isAxiosError<InquiryErrorBody>(error)) {
    return getApiMessage(
      error.response?.data,
      "We couldn't send that just now. Try again.",
    );
  }
  return "We couldn't send that just now. Try again.";
}
