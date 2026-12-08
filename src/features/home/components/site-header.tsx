import { useState } from "react";
import { List, X } from "@phosphor-icons/react";
import { Link, useLocation } from "react-router-dom";
import { Logo } from "@/shared/components/brand/logo";
import { buttonVariants } from "@/shared/components/ui/button";
import { corporateUrl } from "@/shared/lib/apps";
import { cn } from "cn";

const paperNav = [
  { to: "/marketplace", label: "Shop" },
  { href: corporateUrl("/signup/corporate"), label: "For companies" },
];

const inkNav = [
  { to: "/marketplace", label: "Shop" },
  { href: corporateUrl("/signup/corporate"), label: "For companies" },
  { to: "/#sell", label: "Sell" },
];

type SiteHeaderProps = {
  variant?: "paper" | "ink";
};

export function SiteHeader({ variant = "paper" }: SiteHeaderProps) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ink = variant === "ink";
  const nav = ink ? inkNav : paperNav;

  return (
    <header
      className={cn(
        "border-b",
        ink
          ? "border-white/10 bg-navy text-white"
          : "border-border bg-white",
      )}
    >
      <div className={cn(ink && "px-4")}>
        <div
          className={cn(
            "mx-auto flex max-w-7xl items-center gap-8",
            ink ? "h-[84px] px-4 md:px-10" : "h-16 px-6",
            ink && "border-x border-white/10",
          )}
        >
        <Logo variant={ink ? "light" : "default"} />
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {nav.map((item) => {
            const className = cn(
              "text-sm",
              ink
                ? "text-white/70 hover:text-white"
                : "text-muted-foreground hover:text-navy",
            );
            if ("href" in item && item.href) {
              return (
                <a key={item.href} href={item.href} className={className}>
                  {item.label}
                </a>
              );
            }
            const to = item.to!;
            const active =
              to === "/marketplace"
                ? pathname.startsWith("/marketplace")
                : to.startsWith("/#")
                  ? false
                  : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  className,
                  active && (ink ? "text-white" : "font-medium text-navy"),
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto hidden items-center gap-5 md:flex">
          <Link
            to="/login"
            className={cn(
              "text-sm",
              ink
                ? "text-white/80 hover:text-white"
                : cn(buttonVariants({ variant: "outline" }), "h-9 px-3"),
            )}
          >
            Login
          </Link>
          <Link
            to="/signup"
            className={cn(
              ink
                ? "inline-flex h-9 items-center rounded-[10px] bg-primary px-3.5 text-sm font-medium text-white hover:bg-[#e56000]"
                : cn(buttonVariants(), "h-9 px-3"),
            )}
          >
            Create account
          </Link>
        </div>
        <button
          type="button"
          className={cn(
            "ml-auto inline-flex size-9 items-center justify-center rounded-[10px] border md:hidden",
            ink ? "border-white/20 text-white" : "border-border text-navy",
          )}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-4" /> : <List className="size-4" />}
        </button>
        </div>
      </div>
      {open ? (
        <div
          className={cn(
            "border-t px-6 py-4 md:hidden",
            ink ? "border-white/10" : "border-border",
          )}
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-3">
            {nav.map((item) =>
              "href" in item && item.href ? (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.to}
                  to={item.to!}
                  className="text-sm font-medium"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ),
            )}
            <Link
              to="/signup"
              className={cn("text-sm", ink ? "text-white/70" : "text-muted-foreground")}
              onClick={() => setOpen(false)}
            >
              Create free account
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
