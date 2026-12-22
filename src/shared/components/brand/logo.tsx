import { Link } from "react-router-dom";
import { cn } from "cn";

type LogoProps = {
  className?: string;
  to?: string;
  /** Use on dark/overlaid backgrounds */
  variant?: "default" | "light";
};

export function Logo({ className, to = "/", variant = "default" }: LogoProps) {
  const light = variant === "light";

  return (
    <Link to={to} className={cn("inline-flex items-center gap-2", className)}>
      {/* <span
        className={cn(
          "flex size-8 items-center justify-center rounded-md",
          light
            ? "bg-white text-[var(--orange)]"
            : "bg-navy text-[var(--orange)]",
        )}
      >
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
          <path
            fill="currentColor"
            d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Zm2.2.9v6.7L12 18.7l5.8-3.6V8.4L12 4.9 6.2 8.4Z"
          />
        </svg>
      </span> */}
      <span
        className={cn(
          "text-base font-semibold tracking-tight md:text-lg",
          light ? "text-white" : "text-navy",
        )}
      >
        Office Giant
      </span>
    </Link>
  );
}
