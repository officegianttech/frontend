import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  getAuthErrorMessage,
  hasActiveCorporateMembership,
  useCurrentSession,
  useLogout,
} from "@/features/auth/services";
import { MarketplaceLayout } from "@/features/marketplace/components/marketplace-layout";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { corporateUrl } from "@/shared/lib/apps";
import { cn } from "cn";

export function MarketplaceAccountPage() {
  return (
    <MarketplaceLayout>
      <MarketplaceAccountContent />
    </MarketplaceLayout>
  );
}

function MarketplaceAccountContent() {
  const navigate = useNavigate();
  const session = useCurrentSession();
  const logout = useLogout();
  const user = session.data?.user;

  if (!user) return null;

  const corporate = hasActiveCorporateMembership(session.data);

  function onLogout() {
    void navigate("/marketplace", { replace: true });
    logout.mutate(undefined, {
      onSuccess: () => {
        toast.success("You have been logged out");
      },
      onError: (error) => {
        toast.error(getAuthErrorMessage(error, "Could not log out."));
      },
    });
  }

  return (
    <div className="mx-auto max-w-marketplace px-4 pt-6 pb-12 md:px-6 md:pb-16">
      <h1 className="text-2xl font-medium tracking-[-0.03em] text-navy md:text-3xl">
        Account
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Signed in as {user.firstName} {user.lastName}
      </p>
      <p className="mt-1 text-sm text-navy">{user.email}</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/marketplace"
          className={cn(buttonVariants({ variant: "outline" }), "h-9")}
        >
          Continue shopping
        </Link>
        {corporate ? (
          <a
            href={corporateUrl("/corporate")}
            className={cn(buttonVariants({ variant: "outline" }), "h-9")}
          >
            Company workspace
          </a>
        ) : null}
        <Button
          type="button"
          variant="outline"
          className="h-9"
          onClick={onLogout}
          disabled={logout.isPending}
        >
          Log out
        </Button>
      </div>
    </div>
  );
}
