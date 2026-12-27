import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CircleNotch } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type FieldErrors } from "react-hook-form";
import { toast } from "sonner";
import {
  AUTH_REDIRECT_QUERY,
  loginPath,
  postAuthPath,
} from "@/features/auth/components/auth-guard";
import {
  AuthHeader,
  AuthRequiredMark,
} from "@/features/auth/components/auth-header";
import {
  AuthStagger,
  AuthStaggerItem,
} from "@/features/auth/components/auth-stagger";
import { GoogleMark } from "@/features/auth/components/google-mark";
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
  authFooterClassName,
  authFormClassName,
  authLinkClassName,
  authStackClassName,
} from "@/features/auth/lib/auth-styles";
import { getApiMessage } from "@/shared/lib/api-message";
import { api } from "@/shared/lib/api";
import type { CurrentSession } from "@/features/auth/types";
import { Button } from "@/shared/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { PhoneInput } from "@/shared/components/ui/phone-input";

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
      phoneCountryCode: "+234",
      phone: "",
      password: "",
    },
  });
  const values = form.watch();
  const canSubmit =
    values.firstName.trim() !== "" &&
    values.lastName.trim() !== "" &&
    values.email.trim() !== "" &&
    values.password.trim() !== "";

  function onSubmit(values: SignupValues) {
    createAccount.mutate(
      {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        phoneCountryCode: values.phoneCountryCode,
        phone: values.phone,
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

  function onInvalid(errors: FieldErrors<SignupValues>) {
    const first =
      errors.firstName?.message ??
      errors.lastName?.message ??
      errors.email?.message ??
      errors.phone?.message ??
      errors.password?.message;
    toast.error(first ?? "Please check the form.");
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit, onInvalid)}
      className="w-full"
      noValidate
    >
      <AuthStagger className={authStackClassName}>
        <AuthStaggerItem className="w-full">
          <AuthHeader
            title="Create account"
          />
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
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Controller
                name="firstName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-2">
                    <FieldLabel htmlFor={field.name}>
                      First name
                      <AuthRequiredMark />
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="text"
                      placeholder="John"
                      autoComplete="given-name"
                      aria-invalid={fieldState.invalid}
                      aria-required
                    />
                  </Field>
                )}
              />

              <Controller
                name="lastName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-2">
                    <FieldLabel htmlFor={field.name}>
                      Last name
                      <AuthRequiredMark />
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="text"
                      placeholder="Doe"
                      autoComplete="family-name"
                      aria-invalid={fieldState.invalid}
                      aria-required
                    />
                  </Field>
                )}
              />
            </div>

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
              name="phone"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <FieldLabel htmlFor={field.name}>
                    Phone number
                  </FieldLabel>
                  <PhoneInput
                    id={field.name}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    countryCode={form.watch("phoneCountryCode")}
                    onCountryCodeChange={(code) => {
                      form.setValue("phoneCountryCode", code, {
                        shouldDirty: true,
                      });
                    }}
                    placeholder="801 234 5678"
                    autoComplete="tel"
                    aria-invalid={fieldState.invalid}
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
                  autoComplete="new-password"
                  placeholder="Create a password"
                />
              )}
            />
          </FieldGroup>

          <Button
            type="submit"
            className="w-full"
            disabled={!canSubmit || createAccount.isPending}
          >
            {createAccount.isPending ? (
              <CircleNotch className="size-5 animate-spin" weight="bold" />
            ) : (
              "Create account"
            )}
          </Button>
        </AuthStaggerItem>

        <AuthStaggerItem className="flex w-full flex-col items-center gap-4">
          <p className={authFooterClassName}>
            Already have an account?{" "}
            <Link to={loginPath(redirectTo)} className={authLinkClassName}>
              Login
            </Link>
          </p>
          {/* <p className={authFooterClassName}>
            Buying for a company?{" "}
            <a
              href={corporateUrl("/signup/corporate")}
              className={authLinkClassName}
            >
              Create a company account
            </a>
          </p> */}
        </AuthStaggerItem>
      </AuthStagger>
    </form>
  );
}
