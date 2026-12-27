import { useState, type ReactNode } from "react";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import type {
  ControllerFieldState,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from "react-hook-form";
import { AuthRequiredMark } from "@/features/auth/components/auth-header";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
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
  requiredMark?: boolean;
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
  placeholder = "Enter password",
  autoComplete = "current-password",
  requiredMark = true,
  rightSlot,
  className,
}: PasswordFieldProps<TFieldValues, TName>) {
  const [visible, setVisible] = useState(false);

  return (
    <Field data-invalid={fieldState.invalid} className={cn("gap-2", className)}>
      <div className="flex items-center justify-between gap-3">
        <FieldLabel htmlFor={field.name}>
          {label}
          {requiredMark ? <AuthRequiredMark /> : null}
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
          aria-required={requiredMark}
          className={cn(
            "pr-10",
            !visible &&
              field.value &&
              "font-[Verdana,sans-serif] !text-[10px] md:!text-xs",
          )}
        />
        <button
          type="button"
          className="absolute top-1/2 right-1 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-navy"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? (
            <EyeSlash className="size-4.5" weight="regular" />
          ) : (
            <Eye className="size-4.5" weight="regular" />
          )}
        </button>
      </div>
    </Field>
  );
}
