import { Link } from "react-router-dom";
import { CircleNotch } from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  getAuthErrorMessage,
  useCurrentSession,
  useResendEmailConfirmation,
} from "@/features/auth/services";
import { getApiMessage } from "@/shared/lib/api-message";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { cn } from "cn";

export function MarketplaceCheckoutVerify() {
  const session = useCurrentSession();
  const resend = useResendEmailConfirmation();
  const email = session.data?.user?.email ?? "your email";

  return (
    <div className="rounded-[10px] border border-border bg-white p-4 md:rounded-2xl md:p-8">
      <h2 className="text-base font-medium tracking-[-0.03em] text-navy md:text-xl">
        Confirm your email to check out
      </h2>
      <p className="mt-2 text-xs leading-5 text-muted-foreground md:text-sm md:leading-6">
        We sent a confirmation link to {email}. You can keep shopping, but you
        need to confirm before paying.
      </p>
      <div className="mt-4 flex flex-col gap-2.5 sm:mt-6 sm:flex-row sm:gap-3">
        <Button
          type="button"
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
        <Link
          to="/cart"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Back to cart
        </Link>
      </div>
    </div>
  );
}
