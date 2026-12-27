import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CircleNotch } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type FieldErrors } from "react-hook-form";
import { toast } from "sonner";
import {
  AUTH_REDIRECT_QUERY,
  postAuthPath,
  signupPath,
} from "@/features/auth/components/auth-guard";
import {
  AuthHeader,
  AuthRequiredMark,
} from "@/features/auth/components/auth-header";
import { AuthStagger, AuthStaggerItem } from "@/features/auth/components/auth-stagger";
import { GoogleMark } from "@/features/auth/components/google-mark";
import { PasswordField } from "@/features/auth/components/password-field";
import {
  getAuthErrorMessage,
  sessionQueryKey,
  useLogin,
} from "@/features/auth/services";
import { loginSchema, type LoginValues } from "@/features/auth/lib/auth-schemas";
import {
  authBrandLinkClassName,
  authFooterClassName,
  authFormClassName,
  authLinkClassName,
  authStackClassName,
} from "@/features/auth/lib/auth-styles";
import { getApiMessage } from "@/shared/lib/api-message";
import { api } from "@/shared/lib/api";
import type { CurrentSession } from "@/features/auth/types";
import { Button } from "@/shared/components/ui/button";
import { Checkbox } from "@/shared/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const queryClient = useQueryClient();
  const redirectTo = postAuthPath(params.get(AUTH_REDIRECT_QUERY));
  const login = useLogin();
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });
  const values = form.watch();
  const canSubmit =
    values.email.trim() !== "" && values.password.trim() !== "";

  function onSubmit(values: LoginValues) {
    login.mutate(
      {
        email: values.email,
        password: values.password,
      },
      {
        onSuccess: async (response) => {
          toast.success(getApiMessage(response, "Login successful"));
          const { data } = await api.get<CurrentSession>("/auth/me");
          queryClient.setQueryData(sessionQueryKey, data.data);
          void navigate(redirectTo, { replace: true });
        },
        onError: (error) => {
          toast.error(getAuthErrorMessage(error, "Could not sign in."));
        },
      },
    );
  }

  function onInvalid(errors: FieldErrors<LoginValues>) {
    toast.error(
      errors.email?.message ?? errors.password?.message ?? "Please check the form.",
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit, onInvalid)}
      className="w-full"
      noValidate
    >
      <AuthStagger className={authStackClassName}>
        <AuthStaggerItem className="w-full">
          <AuthHeader title="Welcome back!" />
        </AuthStaggerItem>

        <AuthStaggerItem className={authFormClassName}>
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 text-xs text-navy shadow-xs sm:text-sm"
          >
            <GoogleMark className="size-4.5" />
            Continue with Google
          </Button>

          <div className="flex w-full items-center gap-3">
            <span className="h-px flex-1 bg-border" aria-hidden="true" />
            <span className="text-xs text-muted-foreground">or</span>
            <span className="h-px flex-1 bg-border" aria-hidden="true" />
          </div>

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

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <PasswordField
                  field={field}
                  fieldState={fieldState}
                  placeholder="Enter password"
                />
              )}
            />

            <div className="flex items-center justify-between gap-3">
              <Controller
                name="rememberMe"
                control={form.control}
                render={({ field }) => (
                  <label
                    htmlFor="rememberMe"
                    className="flex w-fit cursor-pointer items-center gap-2 text-xs text-navy sm:text-sm"
                  >
                    <Checkbox
                      id="rememberMe"
                      checked={field.value}
                      onCheckedChange={(checked) => {
                        field.onChange(checked === true);
                      }}
                      className="size-3.5 rounded-[3px] sm:size-4 sm:rounded-[4px] [&_svg]:!size-2.5 sm:[&_svg]:!size-3.5"
                    />
                    Remember me
                  </label>
                )}
              />
              <Link
                to={
                  redirectTo === "/"
                    ? "/forgot-password"
                    : `/forgot-password?${AUTH_REDIRECT_QUERY}=${encodeURIComponent(redirectTo)}`
                }
                className={authBrandLinkClassName}
              >
                Forgot password?
              </Link>
            </div>
          </FieldGroup>

          <Button
            type="submit"
            className="w-full"
            disabled={!canSubmit || login.isPending}
          >
            {login.isPending ? (
              <CircleNotch className="size-5 animate-spin" weight="bold" />
            ) : (
              "Login"
            )}
          </Button>
        </AuthStaggerItem>

        <AuthStaggerItem>
          <p className={authFooterClassName}>
            New here?{" "}
            <Link to={signupPath(redirectTo)} className={authLinkClassName}>
              Create account
            </Link>
          </p>
        </AuthStaggerItem>
      </AuthStagger>
    </form>
  );
}
