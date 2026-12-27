import * as React from "react";
import { cn } from "cn";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

export type PhoneCountry = {
  code: string;
  iso2: string;
  name: string;
  flag: string;
};

export const defaultPhoneCountries: PhoneCountry[] = [
  { code: "+234", iso2: "NG", name: "Nigeria", flag: "🇳🇬" },
  { code: "+233", iso2: "GH", name: "Ghana", flag: "🇬🇭" },
  { code: "+254", iso2: "KE", name: "Kenya", flag: "🇰🇪" },
  { code: "+27", iso2: "ZA", name: "South Africa", flag: "🇿🇦" },
  { code: "+1", iso2: "US", name: "United States", flag: "🇺🇸" },
  { code: "+44", iso2: "GB", name: "United Kingdom", flag: "🇬🇧" },
];

type PhoneInputProps = Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "onChange"
> & {
  value: string;
  onChange: (value: string) => void;
  countryCode?: string;
  onCountryCodeChange?: (code: string) => void;
  countries?: PhoneCountry[];
};

export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  function PhoneInput(
    {
      value,
      onChange,
      countryCode = "+234",
      onCountryCodeChange,
      countries = defaultPhoneCountries,
      className,
      disabled,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) {
    const selected =
      countries.find((country) => country.code === countryCode) ?? countries[0];

    return (
      <div
        data-slot="phone-input"
        className={cn(
          "flex h-9 w-full overflow-hidden rounded-lg border border-border bg-white shadow-xs transition-colors focus-within:border-border md:h-10",
          ariaInvalid === true && "border-destructive",
          className,
        )}
      >
        <Select
          modal={false}
          value={selected?.code}
          disabled={disabled}
          onValueChange={(next) => {
            if (next != null) onCountryCodeChange?.(next);
          }}
        >
          <SelectTrigger
            type="button"
            aria-label="Country code"
            iconWeight="bold"
            iconClassName="size-3 text-navy"
            className="h-9 w-auto shrink-0 rounded-none border-0 border-r border-border bg-transparent px-2.5 text-xs shadow-none hover:bg-transparent focus-visible:border-0 focus-visible:ring-0 data-[size=default]:h-9 md:h-10 md:text-sm md:data-[size=default]:h-10 dark:bg-transparent dark:hover:bg-transparent"
          >
            <SelectValue className="text-xs text-navy md:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true">{selected?.flag}</span>
                <span>{selected?.code}</span>
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent
            align="start"
            alignItemWithTrigger={false}
            className="min-w-52 w-auto"
          >
            {countries.map((country) => (
              <SelectItem
                key={`${country.iso2}-${country.code}`}
                value={country.code}
              >
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true">{country.flag}</span>
                  <span>
                    {country.name} {country.code}
                  </span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          {...props}
          ref={ref}
          type="tel"
          inputMode="tel"
          disabled={disabled}
          aria-invalid={ariaInvalid}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 min-w-0 flex-1 rounded-none border-0 bg-transparent px-3 text-xs shadow-none placeholder:text-xs placeholder:text-muted-foreground focus-visible:border-0 focus-visible:ring-0 md:h-10 md:text-sm md:placeholder:text-sm"
        />
      </div>
    );
  },
);
