const STORAGE_KEY = "og.password-reset";

export type PasswordResetSession = {
  email: string;
  resetToken: string;
  expiresAt: string;
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof sessionStorage !== "undefined";
}

export function readPasswordResetSession(): PasswordResetSession | null {
  if (!canUseStorage()) return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PasswordResetSession;
    if (
      typeof parsed.email !== "string" ||
      typeof parsed.resetToken !== "string" ||
      typeof parsed.expiresAt !== "string"
    ) {
      return null;
    }
    if (Date.parse(parsed.expiresAt) <= Date.now()) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writePasswordResetSession(value: PasswordResetSession) {
  if (!canUseStorage()) return;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
}

export function clearPasswordResetSession() {
  if (!canUseStorage()) return;
  sessionStorage.removeItem(STORAGE_KEY);
}
