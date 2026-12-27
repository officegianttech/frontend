import { CircleNotch, X } from "@phosphor-icons/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Controller, useForm, type FieldErrors } from "react-hook-form";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import welcomeImage from "@/assets/vecteezy_smiling-business-owner-working-on-laptop-with-packages_60656440.jpeg";
import { ease } from "@/features/marketplace/lib/motion";
import {
  getNewsletterErrorMessage,
  subscribeNewsletter,
  welcomeNewsletterSchema,
  type WelcomeNewsletterInput,
} from "@/features/marketplace/services/newsletter";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { corporateUrl } from "@/shared/lib/apps";

const STORAGE_KEY = "og-marketplace-welcome-dismissed";
const OPEN_DELAY_MS = 700;

function wasDismissed() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function persistDismissed() {
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Private mode can block storage; the session still closes.
  }
}

export function MarketplaceWelcomeModal() {
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const form = useForm<WelcomeNewsletterInput>({
    resolver: zodResolver(welcomeNewsletterSchema),
    defaultValues: { email: "" },
  });

  useEffect(() => {
    if (pathname !== "/") return;
    if (wasDismissed()) return;

    const timeout = window.setTimeout(() => setOpen(true), OPEN_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, [pathname]);

  function dismiss() {
    persistDismissed();
    setOpen(false);
  }

  async function onSubmit(values: WelcomeNewsletterInput) {
    try {
      await subscribeNewsletter(values.email.trim());
      setSent(true);
      persistDismissed();
      window.setTimeout(() => setOpen(false), 1400);
    } catch (caught) {
      toast.error(getNewsletterErrorMessage(caught));
    }
  }

  function onInvalid(errors: FieldErrors<WelcomeNewsletterInput>) {
    toast.error(errors.email?.message ?? "Please enter a valid email.");
  }

  if (pathname !== "/") {
    return null;
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) dismiss();
      }}
    >
      <DialogContent
        showCloseButton={false}
        overlayClassName="duration-[400ms]"
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-hidden p-0 duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] data-open:animate-none data-closed:animate-none data-starting-style:opacity-0 data-starting-style:-translate-y-[calc(50%+1.75rem)] data-ending-style:opacity-0 data-ending-style:-translate-y-[calc(50%+0.5rem)] motion-reduce:duration-150 motion-reduce:data-starting-style:-translate-y-1/2 motion-reduce:data-ending-style:-translate-y-1/2 sm:max-w-3xl md:grid md:max-w-4xl md:grid-cols-2"
      >
        <div className="relative hidden min-h-72 overflow-hidden md:block">
          <img
            src={welcomeImage}
            alt=""
            className="absolute inset-0 size-full object-cover"
          />
          <div
            className="absolute inset-0 bg-linear-to-t from-navy/75 to-navy/5"
            aria-hidden
          />
        </div>
        <div className="relative flex flex-col px-6 pt-14 pb-6 sm:px-10 sm:pt-10 sm:pb-10">
          <div className="absolute top-2 right-2">
            <DialogClose
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-navy/50 outline-none hover:bg-secondary hover:text-navy"
              aria-label="Close"
            >
              <X className="size-3.5" weight="bold" />
            </DialogClose>
          </div>
          <DialogTitle className="text-center text-2xl font-medium tracking-[-0.03em] text-navy sm:text-[1.75rem] sm:leading-9">
            Stay in the loop
          </DialogTitle>
          <DialogDescription className="mx-auto mt-4 max-w-xs text-center text-xs font-normal leading-5 text-navy md:text-sm">
            Be the first to know about our latest deals <br /> and exclusive offers!
          </DialogDescription>
          <AnimatePresence mode="wait" initial={false}>
            {sent ? (
              <motion.p
                key="sent"
                className="mt-6 text-center text-sm font-medium leading-5 text-navy"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0.15 : 0.25, ease }}
              >
                You're on the list.
              </motion.p>
            ) : (
              <motion.form
                key="form"
                onSubmit={form.handleSubmit(onSubmit, onInvalid)}
                className="mt-8 flex flex-col gap-3"
                noValidate
                initial={false}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0.15 : 0.25, ease }}
              >
                <Controller
                  name="email"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid} className="gap-0">
                      <FieldLabel htmlFor="welcome-email" className="sr-only">
                        Email address
                      </FieldLabel>
                      <Input
                        {...field}
                        id="welcome-email"
                        type="email"
                        placeholder="Your email address"
                        autoComplete="email"
                        aria-invalid={fieldState.invalid}
                        aria-required
                        className="h-11 md:h-10"
                      />
                    </Field>
                  )}
                />
                <Button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                  className="h-11 w-full md:h-10"
                >
                  {form.formState.isSubmitting ? (
                    <CircleNotch
                      className="size-5 animate-spin"
                      weight="bold"
                    />
                  ) : (
                    "Subscribe"
                  )}
                </Button>
                <button
                  type="button"
                  className="mx-auto flex min-h-11 w-fit cursor-pointer items-center text-xs font-medium text-navy hover:text-navy md:text-[13px]"
                  onClick={dismiss}
                >
                  No thanks!
                </button>
              </motion.form>
            )}
          </AnimatePresence>
          <p className="mt-6 text-center text-[10px] text-muted-foreground/80 md:text-xs">
            By entering your email, you consent to receive marketing emails. <br /> See
            our{" "}
            <a
              href={corporateUrl("/privacy")}
              className="text-sky-800/80 underline-offset-2 hover:text-sky-90"
            >
              Privacy policy
            </a>{" "}
            for more information.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}