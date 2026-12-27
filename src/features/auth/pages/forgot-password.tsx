import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CircleNotch } from "@phosphor-icons/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type FieldErrors } from "react-hook-form";
import { toast } from "sonner";
import {
  AUTH_REDIRECT_QUERY,
  loginPath,
} from "@/features/auth/components/auth-guard";
import {
  AuthHeader,
  AuthRequiredMark,
} from "@/features/auth/components/auth-header";
import { OtpField } from "@/features/auth/components/otp-field";
import {
  AuthStagger,
  AuthStaggerItem,
} from "@/features/auth/components/auth-stagger";
import { PasswordField } from "@/features/auth/components/password-field";
import {
  forgotPasswordEmailSchema,
  forgotPasswordOtpSchema,
  forgotPasswordResetSchema,
  type ForgotPasswordEmailValues,
  type ForgotPasswordOtpValues,
  type ForgotPasswordResetValues,
} from "@/features/auth/lib/auth-schemas";
import {
  clearPasswordResetSession,
  readPasswordResetSession,
  writePasswordResetSession,
} from "@/features/auth/lib/password-reset-storage";
import {
  authFooterClassName,
  authFormClassName,
  authLinkClassName,
  authMutedLinkClassName,
  authStackClassName,
} from "@/features/auth/lib/auth-styles";
import {
  getAuthErrorMessage,
  useRequestPasswordReset,
  useResetPassword,
  useVerifyPasswordResetCode,
} from "@/features/auth/services";
import { getApiMessage } from "@/shared/lib/api-message";
import { Button } from "@/shared/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";

const RESEND_SECONDS = 30;
const EMAIL_QUERY = "email";

type Step = "request" | "code" | "password";

function emailFromSearch(params: URLSearchParams) {
  const value = params.get(EMAIL_QUERY)?.trim() ?? "";
  const parsed = forgotPasswordEmailSchema.safeParse({ email: value });
  return parsed.success ? parsed.data.email : "";
}

function isResetSessionFor(email: string) {
  const stored = readPasswordResetSession();
  if (!stored || !email) return false;
  return stored.email.toLowerCase() === email.toLowerCase();
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const loginTo = loginPath(params.get(AUTH_REDIRECT_QUERY));
  const email = emailFromSearch(params);
  const [resendIn, setResendIn] = useState(0);
  const [, setResetTick] = useState(0);

  function syncResetSession() {
    setResetTick((current) => current + 1);
  }
  const requestReset = useRequestPasswordReset();
  const verifyCode = useVerifyPasswordResetCode();
  const resetPassword = useResetPassword();

  const step: Step = isResetSessionFor(email)
    ? "password"
    : email
      ? "code"
      : "request";

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((current) => current - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  function setEmailQuery(nextEmail: string | null) {
    const next = new URLSearchParams(params);
    if (nextEmail) next.set(EMAIL_QUERY, nextEmail);
    else next.delete(EMAIL_QUERY);
    setParams(next, { replace: true });
  }

  return (
    <AuthStagger key={step} className={authStackClassName}>
      {step === "request" ? (
        <RequestStep
          defaultEmail={email}
          pending={requestReset.isPending}
          loginTo={loginTo}
          onSubmit={(value) => {
            requestReset.mutate(value, {
              onSuccess: (response) => {
                toast.success(getApiMessage(response, "If an account exists, we've sent a verification code to your email."));
                clearPasswordResetSession();
                syncResetSession();
                setResendIn(RESEND_SECONDS);
                setEmailQuery(value);
              },
              onError: (error) => {
                toast.error(
                  getAuthErrorMessage(error, "Could not send a verification code."),
                );
              },
            });
          }}
        />
      ) : null}
      {step === "code" ? (
        <CodeStep
          email={email}
          pending={requestReset.isPending || verifyCode.isPending}
          resendIn={resendIn}
          loginTo={loginTo}
          onChangeEmail={() => {
            clearPasswordResetSession();
            syncResetSession();
            setEmailQuery(null);
          }}
          onResend={() => {
            if (resendIn > 0 || requestReset.isPending) return;
            requestReset.mutate(email, {
              onSuccess: (response) => {
                toast.success(
                  getApiMessage(
                    response,
                    "If an account exists, we've sent a verification code to your email.",
                  ),
                );
                setResendIn(RESEND_SECONDS);
              },
              onError: (error) => {
                toast.error(
                  getAuthErrorMessage(error, "Could not send a verification code."),
                );
              },
            });
          }}
          onSubmit={(code) => {
            verifyCode.mutate(
              { email, code },
              {
                onSuccess: (response) => {
                  writePasswordResetSession({
                    email,
                    resetToken: response.data.resetToken,
                    expiresAt: response.data.expiresAt,
                  });
                  syncResetSession();
                },
                onError: (error) => {
                  toast.error(
                    getAuthErrorMessage(
                      error,
                      "This code is invalid or has expired",
                    ),
                  );
                },
              },
            );
          }}
        />
      ) : null}
      {step === "password" ? (
        <PasswordStep
          pending={resetPassword.isPending}
          loginTo={loginTo}
          onSubmit={(password) => {
            const stored = readPasswordResetSession();
            if (!stored) {
              clearPasswordResetSession();
              syncResetSession();
              return;
            }
            resetPassword.mutate(
              { resetToken: stored.resetToken, password },
              {
                onSuccess: (response) => {
                  toast.success(getApiMessage(response, "Password updated"));
                  clearPasswordResetSession();
                  syncResetSession();
                  void navigate(loginTo, { replace: true });
                },
                onError: (error) => {
                  toast.error(
                    getAuthErrorMessage(
                      error,
                      "This reset link is invalid or has expired",
                    ),
                  );
                  clearPasswordResetSession();
                  syncResetSession();
                },
              },
            );
          }}
        />
      ) : null}
    </AuthStagger>
  );
}

function RequestStep({
  defaultEmail,
  pending,
  loginTo,
  onSubmit,
}: {
  defaultEmail: string;
  pending: boolean;
  loginTo: string;
  onSubmit: (email: string) => void;
}) {
  const form = useForm<ForgotPasswordEmailValues>({
    resolver: zodResolver(forgotPasswordEmailSchema),
    defaultValues: { email: defaultEmail },
  });
  const email = form.watch("email");
  const canSubmit = email.trim() !== "";

  return (
    <>
      <AuthStaggerItem className="w-full">
        <AuthHeader
          title="Forgot password"
          // subtitle="Enter the email on your account and we'll send a code."
        />
      </AuthStaggerItem>
      <AuthStaggerItem className={authFormClassName}>
        <form
          className={authFormClassName}
          noValidate
          onSubmit={form.handleSubmit((values) => onSubmit(values.email.trim()))}
        >
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <FieldLabel htmlFor={field.name}>
                    Email address
                    <AuthRequiredMark />
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="email"
                    placeholder="you@email.com"
                    autoComplete="email"
                    aria-invalid={fieldState.invalid}
                    aria-required
                  />
                </Field>
              )}
            />
          </FieldGroup>
          <Button
            type="submit"
            className="w-full"
            disabled={!canSubmit || pending}
          >
            {pending ? (
              <CircleNotch className="size-5 animate-spin" weight="bold" />
            ) : (
              "Send code"
            )}
          </Button>
        </form>
      </AuthStaggerItem>
      <AuthStaggerItem>
        <p className={authFooterClassName}>
          <Link to={loginTo} className={authMutedLinkClassName}>
            Back to login
          </Link>
        </p>
      </AuthStaggerItem>
    </>
  );
}

function CodeStep({
  email,
  pending,
  resendIn,
  loginTo,
  onChangeEmail,
  onResend,
  onSubmit,
}: {
  email: string;
  pending: boolean;
  resendIn: number;
  loginTo: string;
  onChangeEmail: () => void;
  onResend: () => void;
  onSubmit: (code: string) => void;
}) {
  const form = useForm<ForgotPasswordOtpValues>({
    resolver: zodResolver(forgotPasswordOtpSchema),
    defaultValues: { code: "" },
  });
  const code = form.watch("code");
  const canSubmit = /^\d{6}$/.test(code);

  return (
    <>
      <AuthStaggerItem className="w-full">
        <AuthHeader
          title="Enter the code"
          subtitle={`We sent a 6-digit code to ${email}.`}
        />
      </AuthStaggerItem>
      <AuthStaggerItem className={authFormClassName}>
        <form
          className={authFormClassName}
          noValidate
          onSubmit={form.handleSubmit((values) => onSubmit(values.code))}
        >
          <FieldGroup>
            <Controller
              name="code"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <FieldLabel htmlFor="otp">
                    Code
                    <AuthRequiredMark />
                  </FieldLabel>
                  <OtpField
                    id="otp"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={pending}
                    autoFocus
                  />
                </Field>
              )}
            />
          </FieldGroup>
          <Button
            type="submit"
            className="w-full"
            disabled={!canSubmit || pending}
          >
            {pending ? (
              <CircleNotch className="size-5 animate-spin" weight="bold" />
            ) : (
              "Continue"
            )}
          </Button>
        </form>
        <p className={authFooterClassName}>
          {resendIn > 0 ? (
            <span className="text-muted-foreground">
              Resend in {resendIn}s
            </span>
          ) : (
            <button
              type="button"
              className={authLinkClassName}
              onClick={onResend}
              disabled={pending}
            >
              Resend code
            </button>
          )}
        </p>
      </AuthStaggerItem>
      <AuthStaggerItem className="flex w-full flex-col items-center gap-3">
        <p className={authFooterClassName}>
          <button type="button" className={authLinkClassName} onClick={onChangeEmail}>
            Use a different email
          </button>
        </p>
        <p className={authFooterClassName}>
          <Link to={loginTo} className={authMutedLinkClassName}>
            Back to login
          </Link>
        </p>
      </AuthStaggerItem>
    </>
  );
}

function PasswordStep({
  pending,
  loginTo,
  onSubmit,
}: {
  pending: boolean;
  loginTo: string;
  onSubmit: (password: string) => void;
}) {
  const form = useForm<ForgotPasswordResetValues>({
    resolver: zodResolver(forgotPasswordResetSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });
  const values = form.watch();
  const canSubmit =
    values.password.trim() !== "" && values.confirmPassword.trim() !== "";

  function onInvalid(errors: FieldErrors<ForgotPasswordResetValues>) {
    toast.error(
      errors.password?.message ??
        errors.confirmPassword?.message ??
        "Please check the form.",
    );
  }

  return (
    <>
      <AuthStaggerItem className="w-full">
        <AuthHeader title="Set a new password" />
      </AuthStaggerItem>
      <AuthStaggerItem className={authFormClassName}>
        <form
          className={authFormClassName}
          noValidate
          onSubmit={form.handleSubmit((formValues) => onSubmit(formValues.password), onInvalid)}
        >
          <FieldGroup>
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <PasswordField
                  field={field}
                  fieldState={fieldState}
                  autoComplete="new-password"
                  placeholder="Create a password"
                />
              )}
            />
            <Controller
              name="confirmPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <PasswordField
                  field={field}
                  fieldState={fieldState}
                  label="Confirm password"
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                />
              )}
            />
          </FieldGroup>
          <Button
            type="submit"
            className="w-full"
            disabled={!canSubmit || pending}
          >
            {pending ? (
              <CircleNotch className="size-5 animate-spin" weight="bold" />
            ) : (
              "Update password"
            )}
          </Button>
        </form>
      </AuthStaggerItem>
      <AuthStaggerItem>
        <p className={authFooterClassName}>
          <Link to={loginTo} className={authMutedLinkClassName}>
            Back to login
          </Link>
        </p>
      </AuthStaggerItem>
    </>
  );
}
