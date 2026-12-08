import { Link, useSearchParams } from "react-router-dom";
import {
  AUTH_REDIRECT_QUERY,
  loginPath,
} from "@/features/auth/components/auth-guard";
import { AuthHeader } from "@/features/auth/components/auth-header";
import { AuthStagger, AuthStaggerItem } from "@/features/auth/components/auth-stagger";
import {
  authFooterClassName,
  authLinkClassName,
  authMutedLinkClassName,
  authStackClassName,
  authSubtitleClassName,
} from "@/features/auth/lib/auth-styles";

export function ForgotPasswordPage() {
  const [params] = useSearchParams();
  const loginTo = loginPath(params.get(AUTH_REDIRECT_QUERY));

  return (
    <AuthStagger className={authStackClassName}>
      <AuthStaggerItem>
        <AuthHeader title="Reset password" />
      </AuthStaggerItem>

      <AuthStaggerItem className="space-y-4">
        <p className={`${authSubtitleClassName} text-center`}>
          Email reset is not available yet. If you cannot sign in, contact
          support and we will help from there.
        </p>
        <p className={authFooterClassName}>
          <Link to="/support" className={authLinkClassName}>
            Contact support
          </Link>
        </p>
        <p className={authFooterClassName}>
          <Link to={loginTo} className={authMutedLinkClassName}>
            ← Back to login
          </Link>
        </p>
      </AuthStaggerItem>
    </AuthStagger>
  );
}
