import type { ApiSuccess } from "@/shared/types/api";

export type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  status: "active" | "disabled";
  emailVerified: boolean;
};

export type AuthMembership = {
  id: string;
  orgType: "vendor" | "corporate";
  orgId: string;
  status: "active" | "invited" | "revoked";
};

export type AuthSessionData = {
  user: AuthUser;
  memberships: AuthMembership[];
};

export type AuthResponse = ApiSuccess<AuthSessionData>;

export type CreateIndividualAccountInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneCountryCode?: string;
  phone?: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type CurrentSessionData = AuthSessionData & {
  corporate: {
    id: string;
    businessName: string;
    status: string;
  } | null;
};

export type CurrentSession = ApiSuccess<CurrentSessionData>;
