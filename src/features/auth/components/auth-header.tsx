import {
  authEyebrowClassName,
  authSubtitleClassName,
  authTitleClassName,
} from "@/features/auth/lib/auth-styles";

type AuthHeaderProps = {
  title: string;
  subtitle?: string;
  eyebrow?: string;
};

export function AuthHeader({ title, subtitle, eyebrow }: AuthHeaderProps) {
  return (
    <header className="space-y-1.5 text-left">
      {eyebrow ? <p className={authEyebrowClassName}>{eyebrow}</p> : null}
      <h1 className={authTitleClassName}>{title}</h1>
      {subtitle ? <p className={authSubtitleClassName}>{subtitle}</p> : null}
    </header>
  );
}
