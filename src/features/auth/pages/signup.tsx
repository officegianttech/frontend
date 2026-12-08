import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CircleNotch } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  AUTH_REDIRECT_QUERY,
  loginPath,
  postAuthPath,
} from "@/features/auth/components/auth-guard";
import { AuthHeader } from "@/features/auth/components/auth-header";
import {
  AuthStagger,
  AuthStaggerItem,
} from "@/features/auth/components/auth-stagger";
import { PasswordField } from "@/features/auth/components/password-field";
import {
  getAuthErrorMessage,
  sessionQueryKey,
  useCreateIndividualAccount,
} from "@/features/auth/services";
import {
  signupSchema,
  type SignupValues,
} from "@/features/auth/lib/auth-schemas";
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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";

export function SignupPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const queryClient = useQueryClient();
  const redirectTo = postAuthPath(params.get(AUTH_REDIRECT_QUERY));
  const createAccount = useCreateIndividualAccount();
  const form = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    },
  });

  function onSubmit(values: SignupValues) {
    createAccount.mutate(
      {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
      },
      {
        onSuccess: async (response) => {
          toast.success(getApiMessage(response, "Account created"));
          const { data } = await api.get<CurrentSession>("/auth/me");
          queryClient.setQueryData(sessionQueryKey, data.data);
          void navigate(redirectTo, { replace: true });
        },
        onError: (error) => {
          toast.error(
            getAuthErrorMessage(error, "Could not create your account."),
          );
        },
      },
    );
  }

  return (
    <AuthStagger className={authStackClassName}>
      <AuthStaggerItem>
        <AuthHeader
          title="Create account"
          subtitle="Enter your details to start buying for yourself."
        />
      </AuthStaggerItem>

      <AuthStaggerItem className="space-y-5">
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={authFormClassName}
          noValidate
        >
          <FieldGroup className="gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Controller
                name="firstName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-1.5">
                    <FieldLabel
                      htmlFor={field.name}
                      className={authLabelClassName}
                    >
                      First name
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="text"
                      placeholder="Ada"
                      autoComplete="given-name"
                      aria-invalid={fieldState.invalid}
                      className={authInputClassName}
                    />
                    {fieldState.invalid ? (
                      <FieldError
                        errors={[fieldState.error]}
                        className="text-xs"
                      />
                    ) : null}
                  </Field>
                )}
              />

              <Controller
                name="lastName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-1.5">
                    <FieldLabel
                      htmlFor={field.name}
                      className={authLabelClassName}
                    >
                      Last name
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="text"
                      placeholder="Okonkwo"
                      autoComplete="family-name"
                      aria-invalid={fieldState.invalid}
                      className={authInputClassName}
                    />
                    {fieldState.invalid ? (
                      <FieldError
                        errors={[fieldState.error]}
                        className="text-xs"
                      />
                    ) : null}
                  </Field>
                )}
              />
            </div>

            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-1.5">
                  <FieldLabel
                    htmlFor={field.name}
                    className={authLabelClassName}
                  >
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
                  {fieldState.invalid ? (
                    <FieldError
                      errors={[fieldState.error]}
                      className="text-xs"
                    />
                  ) : null}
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
                  autoComplete="new-password"
                />
              )}
            />
          </FieldGroup>

          <p className="text-left text-sm leading-relaxed text-muted-foreground">
            By signing up you agree to the{" "}
            <Link
              to="/terms"
              className="font-medium text-navy underline-offset-2"
            >
              terms of use
            </Link>{" "}
            and{" "}
            <Link
              to="/privacy"
              className="font-medium text-navy underline-offset-2"
            >
              privacy policy
            </Link>
            .
          </p>

          <Button
            type="submit"
            className={authButtonClassName}
            disabled={createAccount.isPending}
          >
            {createAccount.isPending ? (
              <CircleNotch className="size-5 animate-spin" weight="bold" />
            ) : (
              "Create account"
            )}
          </Button>
        </form>

        <p className={authFooterClassName}>
          Have an account?{" "}
          <Link to={loginPath(redirectTo)} className={authLinkClassName}>
            Sign in
          </Link>
        </p>
        <p className={authFooterClassName}>
          Buying for a company?{" "}
          <a
            href={corporateUrl("/signup/corporate")}
            className={authLinkClassName}
          >
            Create a company account
          </a>
        </p>
      </AuthStaggerItem>
    </AuthStagger>
  );
}