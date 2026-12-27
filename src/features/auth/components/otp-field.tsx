import { useRef } from "react";
import { cn } from "cn";

const OTP_LENGTH = 6;

type OtpFieldProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  id?: string;
  autoFocus?: boolean;
};

export function OtpField({
  value,
  onChange,
  disabled,
  id,
  autoFocus,
}: OtpFieldProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: OTP_LENGTH }, (_, index) => value[index] ?? "");

  function focusAt(index: number) {
    refs.current[Math.max(0, Math.min(OTP_LENGTH - 1, index))]?.focus();
  }

  function update(nextDigits: string[]) {
    onChange(nextDigits.join("").replace(/\D/g, "").slice(0, OTP_LENGTH));
  }

  return (
    <div className="flex w-full gap-1.5 sm:gap-2" role="group" aria-label="One-time code">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node;
          }}
          id={index === 0 ? id : undefined}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && index === 0}
          disabled={disabled}
          maxLength={1}
          aria-label={`Digit ${index + 1}`}
          value={digit}
          onChange={(event) => {
            const next = event.target.value.replace(/\D/g, "");
            if (next.length > 1) {
              const pasted = next.slice(0, OTP_LENGTH);
              const filled = Array.from({ length: OTP_LENGTH }, (_, slot) => pasted[slot] ?? "");
              update(filled);
              focusAt(pasted.length >= OTP_LENGTH ? OTP_LENGTH - 1 : pasted.length);
              return;
            }
            const copy = [...digits];
            copy[index] = next.slice(-1);
            update(copy);
            if (next) focusAt(index + 1);
          }}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !digits[index]) {
              event.preventDefault();
              const copy = [...digits];
              copy[index - 1] = "";
              update(copy);
              focusAt(index - 1);
            }
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              focusAt(index - 1);
            }
            if (event.key === "ArrowRight") {
              event.preventDefault();
              focusAt(index + 1);
            }
          }}
          onPaste={(event) => {
            event.preventDefault();
            const pasted = event.clipboardData
              .getData("text")
              .replace(/\D/g, "")
              .slice(0, OTP_LENGTH);
            if (!pasted) return;
            const filled = Array.from({ length: OTP_LENGTH }, (_, slot) => pasted[slot] ?? "");
            update(filled);
            focusAt(pasted.length >= OTP_LENGTH ? OTP_LENGTH - 1 : pasted.length);
          }}
          className={cn(
            "h-10 min-w-0 flex-1 rounded-lg border border-border bg-white text-center text-sm font-medium text-navy shadow-xs outline-none transition-colors",
            "focus-visible:border-border focus-visible:ring-0",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
        />
      ))}
    </div>
  );
}
