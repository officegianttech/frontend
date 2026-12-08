import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { CaretDown, CheckIcon } from "@phosphor-icons/react";
import {
  endOfDay,
  endOfMonth,
  format,
  startOfDay,
  startOfMonth,
  subDays,
  subMonths,
} from "date-fns";
import { motion, useReducedMotion } from "motion/react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/shared/components/ui/button";
import { Calendar } from "@/shared/components/ui/calendar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { cn } from "cn";

const RANGE_SIDE_PADDING_X = 24; // px-3 left + right
const WIDTH_TRANSITION = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.75,
} as const;

export type DateRangePreset =
  | "all"
  | "today"
  | "last_7_days"
  | "last_30_days"
  | "this_month"
  | "last_month"
  | "custom";

export type DateRangePresetOption = {
  value: DateRangePreset;
  label: string;
};

export const DEFAULT_DATE_RANGE_PRESETS: DateRangePresetOption[] = [
  { value: "all", label: "All dates" },
  { value: "today", label: "Today" },
  { value: "last_7_days", label: "Last 7 days" },
  { value: "last_30_days", label: "Last 30 days" },
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "custom", label: "Custom" },
];

type DateRangeFilterState = {
  preset: DateRangePreset;
  range: DateRange | undefined;
};

type DateRangeFilterProps = {
  value: DateRange | undefined;
  onChange?: (value: DateRange | undefined) => void;
  preset?: DateRangePreset;
  onPresetChange?: (preset: DateRangePreset) => void;
  /** Fires once per user action with the settled preset + range. Prefer this for URL sync. */
  onStateChange?: (state: DateRangeFilterState) => void;
  presets?: DateRangePresetOption[];
  className?: string;
  /** Calendar popover alignment. Defaults to `end`. */
  align?: "start" | "end";
};

export function resolveDateRangePreset(
  preset: DateRangePreset,
): DateRange | undefined {
  const today = startOfDay(new Date());

  switch (preset) {
    case "today":
      return { from: today, to: endOfDay(today) };
    case "last_7_days":
      return { from: subDays(today, 6), to: endOfDay(today) };
    case "last_30_days":
      return { from: subDays(today, 29), to: endOfDay(today) };
    case "this_month":
      return { from: startOfMonth(today), to: endOfDay(today) };
    case "last_month": {
      const previous = subMonths(today, 1);
      return {
        from: startOfMonth(previous),
        to: endOfMonth(previous),
      };
    }
    case "all":
    case "custom":
    default:
      return undefined;
  }
}

function formatRangeDisplay(
  preset: DateRangePreset,
  range: DateRange | undefined,
) {
  if (!range?.from) {
    return preset === "all" ? "All dates" : "Select dates";
  }
  if (
    !range.to ||
    startOfDay(range.from).getTime() === startOfDay(range.to).getTime()
  ) {
    return format(range.from, "MMM d, yyyy");
  }

  const sameYear = range.from.getFullYear() === range.to.getFullYear();
  if (sameYear) {
    return `${format(range.from, "MMM d")} - ${format(range.to, "MMM d, yyyy")}`;
  }
  return `${format(range.from, "MMM d, yyyy")} - ${format(range.to, "MMM d, yyyy")}`;
}

export function DateRangeFilter({
  value,
  onChange,
  preset: controlledPreset,
  onPresetChange,
  onStateChange,
  presets = DEFAULT_DATE_RANGE_PRESETS,
  className,
  align = "end",
}: DateRangeFilterProps) {
  const reduceMotion = useReducedMotion();
  const rangeLabelRef = useRef<HTMLSpanElement>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [rangeSideWidth, setRangeSideWidth] = useState<number | null>(null);
  const [uncontrolledPreset, setUncontrolledPreset] =
    useState<DateRangePreset>("all");

  const preset = controlledPreset ?? uncontrolledPreset;

  function commitState(
    nextPreset: DateRangePreset,
    nextRange: DateRange | undefined,
  ) {
    onPresetChange?.(nextPreset);
    if (controlledPreset === undefined) {
      setUncontrolledPreset(nextPreset);
    }
    onChange?.(nextRange);
    onStateChange?.({ preset: nextPreset, range: nextRange });
  }

  const presetLabel = useMemo(
    () =>
      presets.find((option) => option.value === preset)?.label ?? "All dates",
    [preset, presets],
  );

  const rangeLabel = useMemo(
    () => formatRangeDisplay(preset, value),
    [preset, value],
  );

  useLayoutEffect(() => {
    const label = rangeLabelRef.current;
    if (!label) return;
    setRangeSideWidth(label.offsetWidth + RANGE_SIDE_PADDING_X);
  }, [rangeLabel]);

  function handlePresetSelect(next: DateRangePreset) {
    if (next === "custom") {
      commitState("custom", value);
      setCalendarOpen(true);
      return;
    }
    commitState(next, resolveDateRangePreset(next));
  }

  function handleCalendarSelect(next: DateRange | undefined) {
    commitState("custom", next);
  }

  return (
    <div className={cn("relative inline-flex", className)}>
      {/* Unconstrained measure target — avoids clipped width while animating. */}
      <span
        ref={rangeLabelRef}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 -z-10 whitespace-nowrap text-sm opacity-0"
      >
        {rangeLabel}
      </span>

      <div className="inline-flex h-9 items-stretch overflow-hidden rounded-lg border border-border bg-white">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className={cn(
                  "inline-flex h-full cursor-pointer items-center gap-1.5 px-3 text-sm font-medium text-foreground",
                  "transition-colors hover:bg-[#faf6f1]/60 focus-visible:outline-none",
                )}
              />
            }
          >
            <span className="whitespace-nowrap">{presetLabel}</span>
            <CaretDown
              className="size-3.5 shrink-0 text-muted-foreground"
              weight="bold"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-44 p-1.5">
            {presets.map((option) => {
              const selected = preset === option.value;
              return (
                <DropdownMenuItem
                  key={option.value}
                  aria-checked={selected}
                  className="justify-between gap-3"
                  onClick={() => handlePresetSelect(option.value)}
                >
                  {option.label}
                  {selected ? (
                    <CheckIcon className="size-4 text-navy" weight="bold" />
                  ) : (
                    <span className="size-4" aria-hidden />
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="w-px shrink-0 self-stretch bg-border" aria-hidden />

        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger
            render={
              <motion.button
                type="button"
                initial={false}
                animate={
                  rangeSideWidth == null
                    ? undefined
                    : { width: rangeSideWidth }
                }
                transition={reduceMotion ? { duration: 0 } : WIDTH_TRANSITION}
                className={cn(
                  "inline-flex h-full cursor-pointer items-center overflow-hidden px-3 text-sm text-muted-foreground",
                  "transition-colors hover:bg-[#faf6f1]/60 focus-visible:outline-none",
                )}
              />
            }
          >
            <span className="whitespace-nowrap">{rangeLabel}</span>
          </PopoverTrigger>
          <PopoverPopup align={align} className="w-auto p-0">
            <Calendar
              mode="range"
              numberOfMonths={1}
              selected={value}
              onSelect={handleCalendarSelect}
              defaultMonth={value?.from}
            />
            <div className="flex items-center justify-end border-t border-border px-3 py-2.5">
              <Button
                type="button"
                size="sm"
                className="h-8 px-3 font-medium"
                onClick={() => setCalendarOpen(false)}
              >
                Done
              </Button>
            </div>
          </PopoverPopup>
        </Popover>
      </div>
    </div>
  );
}
