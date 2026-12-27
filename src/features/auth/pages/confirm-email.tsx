import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CircleNotch } from "@phosphor-icons/react";
import { toast } from "sonner";
import { AuthHeader } from "@/features/auth/components/auth-header";
import {
  AuthStagger,
  AuthStaggerItem,
} from "@/features/auth/components/auth-stagger";
import {
  getAuthErrorMessage,
  useConfirmEmail,
  useCurrentSession,
  useResendEmailConfirmation,
} from "@/features/auth/services";
import {
  authFooterClassName,
  authFormClassName,
  authLinkClassName,
  authMutedLinkClassName,
  authStackClassName,
} from "@/features/auth/lib/auth-styles";
import { getApiMessage } from "@/shared/lib/api-message";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { cn } from "cn";

export function ConfirmEmailPage() {
  const [params] = useSearchParams();
  const token = params.get("token")?.trim() ?? "";
  const session = useCurrentSession();
  const confirmEmail = useConfirmEmail();
  const resend = useResendEmailConfirmation();
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    confirmEmail.mutate(token);
  }, [confirmEmail, token]);

  const confirmed = confirmEmail.isSuccess;
  const failed = Boolean(token) && confirmEmail.isError;
  const pending = Boolean(token) && !confirmed && !failed;

  return (
    <AuthStagger className={authStackClassName}>
      <AuthStaggerItem className="w-full">
        {pending ? (
          <AuthHeader
            title="Confirming your email"
            subtitle="Give us a moment while we verify this link."
          />
        ) : null}
        {confirmed ? (
          <AuthHeader
            title="Email confirmed"
            subtitle="You can now check out with this account."
          />
        ) : null}
        {!token ? (
          <AuthHeader
            title="Link missing"
            subtitle="Open the confirmation button in your welcome email, or request a new link."
          />
        ) : null}
        {failed ? (
          <AuthHeader
            title="This link has expired"
            subtitle={getAuthErrorMessage(
              confirmEmail.error,
              "Request a new confirmation email and try again.",
            )}
          />
        ) : null}
      </AuthStaggerItem>

      <AuthStaggerItem className={authFormClassName}>
        {pending ? (
          <div className="flex h-10 items-center justify-center">
            <CircleNotch className="size-5 animate-spin text-navy" weight="bold" />
          </div>
        ) : null}
        {confirmed ? (
          <Link to="/" className={cn(buttonVariants(), "w-full")}>
            Continue shopping
          </Link>
        ) : null}
        {!token || failed ? (
          session.data?.user && !session.data.user.emailVerified ? (
            <Button
              type="button"
              className="w-full"
              disabled={resend.isPending}
              onClick={() => {
                resend.mutate(undefined, {
                  onSuccess: (response) => {
                    toast.success(
                      getApiMessage(response, "Confirmation email sent"),
                    );
                  },
                  onError: (error) => {
                    toast.error(
                      getAuthErrorMessage(
                        error,
                        "Could not send the confirmation email.",
                      ),
                    );
                  },
                });
              }}
            >
              {resend.isPending ? (
                <CircleNotch className="size-5 animate-spin" weight="bold" />
              ) : (
                "Resend email"
              )}
            </Button>
          ) : (
            <Link to="/login" className={cn(buttonVariants(), "w-full")}>
              Login
            </Link>
          )
        ) : null}
      </AuthStaggerItem>

      <AuthStaggerItem>
        <p className={authFooterClassName}>
          <Link to="/" className={authMutedLinkClassName}>
            Back to marketplace
          </Link>
          {session.data?.user ? null : (
            <>
              {" · "}
              <Link to="/login" className={authLinkClassName}>
                Login
              </Link>
            </>
          )}
        </p>
      </AuthStaggerItem>
    </AuthStagger>
  );
}
