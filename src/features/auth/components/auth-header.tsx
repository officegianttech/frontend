import {
  authSubtitleClassName,
  authTitleClassName,
} from "@/features/auth/lib/auth-styles";

type AuthHeaderProps = {
  title: string;
  subtitle?: string;
};

export function AuthRequiredMark() {
  return (
    <span className="text-primary" aria-hidden="true">
      *
    </span>
  );
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <header className="flex w-full flex-col items-center gap-1.5 text-center sm:gap-2">
      <h1 className={authTitleClassName}>{title}</h1>
      {subtitle ? <p className={authSubtitleClassName}>{subtitle}</p> : null}
    </header>
  );
}
