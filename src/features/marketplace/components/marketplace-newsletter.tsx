import { useState, type FormEvent } from "react";
import { CircleNotch } from "@phosphor-icons/react";
import {
  getNewsletterErrorMessage,
  subscribeNewsletter,
} from "@/features/marketplace/services/newsletter";

export function MarketplaceNewsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Enter an email.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await subscribeNewsletter(trimmed);
      setSent(true);
    } catch (caught) {
      setError(getNewsletterErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="newsletter">
      <div className="mx-auto max-w-marketplace px-4 pb-10 md:px-6">
        <div className="flex flex-col justify-between gap-8 rounded-[12px] bg-navy p-6 text-white md:flex-row md:items-center md:p-8">
          <div className="max-w-md">
            <h2
              id="newsletter"
              className="text-2xl font-medium tracking-[-0.03em] md:text-3xl md:leading-[1.15]"
            >
              Sign up & Save
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/70">
            You can subscribe to our newsletter to get updates about new arrivals, exclusive deals, and special offers.
            </p>
          </div>
          {sent ? (
            <p className="text-sm text-white/90">You're on the list.</p>
          ) : (
            <form
              onSubmit={onSubmit}
              className="w-full max-w-md"
              noValidate
            >
              <div className="flex flex-col gap-3 sm:flex-row">
                <label className="sr-only" htmlFor="newsletter-email">
                  Email
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError(null);
                  }}
                  placeholder="Email address"
                  autoComplete="email"
                  className="h-10 min-w-0 flex-1 rounded-[10px] border border-white/15 bg-white/10 px-3 text-sm text-white outline-none placeholder:text-white/40 focus:border-white/40"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[10px] bg-primary px-4 text-sm font-medium text-white hover:bg-primary/80 disabled:opacity-70"
                >
                  {submitting ? (
                    <CircleNotch className="size-4 animate-spin" />
                  ) : null}
                  Subscribe
                </button>
              </div>
              {error ? (
                <p className="mt-2 text-sm text-[#ffb4a2]" role="alert">
                  {error}
                </p>
              ) : null}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
