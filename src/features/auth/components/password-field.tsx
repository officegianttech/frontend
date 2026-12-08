import { useState, type ReactNode } from "react";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import type {
  ControllerFieldState,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from "react-hook-form";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { authInputClassName, authLabelClassName } from "@/features/auth/lib/auth-styles";
import { cn } from "cn";

type PasswordFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  field: ControllerRenderProps<TFieldValues, TName>;
  fieldState: ControllerFieldState;
  label?: string;
  placeholder?: string;
  autoComplete?: string;
  rightSlot?: ReactNode;
  className?: string;
};

export function PasswordField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  field,
  fieldState,
  label = "Password",
  placeholder = "••••••••",
  autoComplete = "current-password",
  rightSlot,
  className,
}: PasswordFieldProps<TFieldValues, TName>) {
  const [visible, setVisible] = useState(false);

  return (
    <Field
      data-invalid={fieldState.invalid}
      className={cn("gap-1.5", className)}
    >
      <div className="flex items-center justify-between gap-3">
        <FieldLabel htmlFor={field.name} className={authLabelClassName}>
          {label}
        </FieldLabel>
        {rightSlot}
      </div>
      <div className="relative">
        <Input
          {...field}
          id={field.name}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={fieldState.invalid}
          className={cn(authInputClassName, "pr-11")}
        />
        <button
          type="button"
          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground transition-colors hover:text-navy"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? (
            <EyeSlash className="size-4" weight="regular" />
          ) : (
            <Eye className="size-4" weight="regular" />
          )}
        </button>
      </div>
    </Field>
  );
}
