import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CircleNotch } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  AUTH_REDIRECT_QUERY,
  postAuthPath,
  signupPath,
} from "@/features/auth/components/auth-guard";
import { AuthHeader } from "@/features/auth/components/auth-header";
import { AuthStagger, AuthStaggerItem } from "@/features/auth/components/auth-stagger";
import { PasswordField } from "@/features/auth/components/password-field";
import {
  getAuthErrorMessage,
  sessionQueryKey,
  useLogin,
} from "@/features/auth/services";
import { loginSchema, type LoginValues } from "@/features/auth/lib/auth-schemas";
import {
  authButtonClassName,
  authFooterClassName,
  authFormClassName,
  authInputClassName,
  authLabelClassName,
  authLinkClassName,
  authStackClassName,
} from "@/features/auth/lib/auth-styles";
import { getApiMessage } from "@/shared/lib/api-message";
import { api } from "@/shared/lib/api";
import { corporateUrl } from "@/shared/lib/apps";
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

  return (
    <AuthStagger className={authStackClassName}>
      <AuthStaggerItem>
        <AuthHeader
          title="Welcome back"
          subtitle="Enter your email and password to continue."
        />
      </AuthStaggerItem>

      <AuthStaggerItem className="space-y-5">
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={authFormClassName}
          noValidate
        >
          <FieldGroup className="gap-4">
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-1.5">
                  <FieldLabel htmlFor={field.name} className={authLabelClassName}>
                    Email address
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="email"
                    placeholder="you@email.com"
                    autoComplete="email"
                    aria-invalid={fieldState.invalid}
                    className={authInputClassName}
                  />
                  {/* {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} className="text-xs" />
                  ) : null} */}
                </Field>
              )}
            />

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <PasswordField field={field} fieldState={fieldState} />
              )}
            />

            <div className="flex items-center justify-between gap-3">
              <Controller
                name="rememberMe"
                control={form.control}
                render={({ field }) => (
                  <label
                    htmlFor="rememberMe"
                    className="flex cursor-pointer items-center gap-2 text-sm text-foreground"
                  >
                    <Checkbox
                      id="rememberMe"
                      checked={field.value}
                      onCheckedChange={(checked) => {
                        field.onChange(checked === true);
                      }}
                    />
                    Remember me
                  </label>
                )}
              />
              <Link
                to={
                  redirectTo === "/marketplace"
                    ? "/forgot-password"
                    : `/forgot-password?${AUTH_REDIRECT_QUERY}=${encodeURIComponent(redirectTo)}`
                }
                className={`shrink-0 text-sm ${authLinkClassName}`}
              >
                Forgot password?
              </Link>
            </div>
          </FieldGroup>

          <Button
            type="submit"
            className={authButtonClassName}
            disabled={login.isPending}
          >
            {login.isPending ? (
              <CircleNotch className="size-5 animate-spin" weight="bold" />
            ) : (
              "Login"
            )}
          </Button>
        </form>

        <p className={authFooterClassName}>
          Don&apos;t have an account?{" "}
          <Link to={signupPath(redirectTo)} className={authLinkClassName}>
            Sign up
          </Link>
        </p>
        <p className={authFooterClassName}>
          Buying for a company?{" "}
          <a href={corporateUrl("/login")} className={authLinkClassName}>
            Company login
          </a>
        </p>
      </AuthStaggerItem>
    </AuthStagger>
  );
}
