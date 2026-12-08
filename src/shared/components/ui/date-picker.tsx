import { useState } from "react";
import { CalendarBlank } from "@phosphor-icons/react";
import { format, isValid, parse } from "date-fns";
import { Calendar } from "@/shared/components/ui/calendar";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { cn } from "cn";

type DatePickerProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  /** Disables dates before this day (inclusive floor). */
  minDate?: Date;
};

function toDate(value: string) {
  if (!value) return undefined;
  const parsed = parse(value, "yyyy-MM-dd", new Date());
  return isValid(parsed) ? parsed : undefined;
}

function toValue(date: Date | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Pick a date",
  className,
  disabled,
  minDate,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = toDate(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            data-empty={!selected}
            className={cn(
              "h-10 w-full justify-start gap-2 px-3 font-normal data-[empty=true]:text-muted-foreground",
              className,
            )}
          />
        }
      >
        <CalendarBlank className="size-4 shrink-0 opacity-60" weight="regular" />
        {selected ? format(selected, "dd/MM/yyyy") : placeholder}
      </PopoverTrigger>
      <PopoverPopup align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selected}
          disabled={minDate ? { before: minDate } : undefined}
          onSelect={(date) => {
            onChange(toValue(date));
            setOpen(false);
          }}
        />
      </PopoverPopup>
    </Popover>
  );
}
