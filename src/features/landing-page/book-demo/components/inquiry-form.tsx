import { useState, type FormEvent } from "react";
import { CircleNotch } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { InquiryErrorModal } from "@/features/landing-page/book-demo/components/inquiry-error-modal";
import { InquirySuccessModal } from "@/features/landing-page/book-demo/components/inquiry-success-modal";
import { ease } from "@/features/landing-page/home/lib/motion";
import {
  createInquiry,
  getInquiryFieldErrors,
  HEAR_ABOUT_US,
  type HearAboutUs,
} from "@/features/home/services/inquiries";
import { Checkbox } from "@/shared/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

const fieldClassName =
  "h-11 w-full rounded-[10px] border border-white/10 bg-transparent px-3 text-sm text-white outline-none [color-scheme:dark] placeholder:text-white/40 focus:border-white/30";

const selectTriggerClassName =
  "h-11! w-full cursor-pointer rounded-[10px] border-white/10 bg-transparent px-3 text-sm text-white shadow-none hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent focus-visible:border-white/30 focus-visible:ring-0 aria-invalid:border-white/10 aria-invalid:ring-0 data-placeholder:text-white/40 [&_svg]:size-3.5 [&_svg]:text-white/60";

const selectContentClassName =
  "rounded-[10px] border-white/10 bg-[color-mix(in_srgb,white_8%,var(--navy))] p-1 text-white shadow-none duration-0 data-open:animate-none data-closed:animate-none [&_span.-z-10]:hidden [&_[data-slot=select-scroll-up-button]]:bg-[color-mix(in_srgb,white_8%,var(--navy))] [&_[data-slot=select-scroll-down-button]]:bg-[color-mix(in_srgb,white_8%,var(--navy))]";

type Inquiry = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  hearAboutUs: HearAboutUs | "";
  newsletter: boolean;
};

const emptyInquiry: Inquiry = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  company: "",
  hearAboutUs: "",
  newsletter: false,
};

export function InquiryForm() {
  const reduceMotion = useReducedMotion();
  const [inquiry, setInquiry] = useState<Inquiry>(emptyInquiry);
  const [errors, setErrors] = useState<Partial<Record<keyof Inquiry, string>>>(
    {},
  );
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [requestFailed, setRequestFailed] = useState(false);

  function update(field: keyof Inquiry, value: string) {
    setInquiry((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const next: Partial<Record<keyof Inquiry, string>> = {};
    if (!inquiry.firstName.trim()) next.firstName = "Enter a first name.";
    if (!inquiry.lastName.trim()) next.lastName = "Enter a last name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email.trim())) {
      next.email = "Enter an email.";
    }
    if (inquiry.phone.trim() && inquiry.phone.replace(/\D/g, "").length < 10) {
      next.phone = "Enter a phone number.";
    }
    if (!inquiry.hearAboutUs) next.hearAboutUs = "Choose an option.";
    return next;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setRequestFailed(false);
    if (Object.keys(next).length > 0 || !inquiry.hearAboutUs) return;

    setSubmitting(true);
    try {
      await createInquiry({
        firstName: inquiry.firstName.trim(),
        lastName: inquiry.lastName.trim(),
        email: inquiry.email.trim(),
        phone: inquiry.phone.trim() || undefined,
        company: inquiry.company.trim() || undefined,
        hearAboutUs: inquiry.hearAboutUs,
        newsletter: inquiry.newsletter,
      });
      setSent(true);
    } catch (error) {
      const fieldErrors = getInquiryFieldErrors(error);
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
      } else {
        setRequestFailed(true);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-w-0">
      <motion.div
        id="inquiry"
        className="scroll-mt-8 rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8"
        initial={reduceMotion ? false : { opacity: 0, y: 32, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.16, ease }}
      >
        <form className="grid gap-4" onSubmit={submit} noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              First name
              <input
                value={inquiry.firstName}
                onChange={(event) => update("firstName", event.target.value)}
                autoComplete="given-name"
                placeholder="John"
                className={fieldClassName}
                aria-invalid={Boolean(errors.firstName)}
              />
              {errors.firstName ? (
                <span className="text-xs text-primary">{errors.firstName}</span>
              ) : null}
            </label>
            <label className="grid gap-1.5 text-sm">
              Last name
              <input
                value={inquiry.lastName}
                onChange={(event) => update("lastName", event.target.value)}
                autoComplete="family-name"
                placeholder="Doe"
                className={fieldClassName}
                aria-invalid={Boolean(errors.lastName)}
              />
              {errors.lastName ? (
                <span className="text-xs text-primary">{errors.lastName}</span>
              ) : null}
            </label>
          </div>
          <label className="grid gap-1.5 text-sm">
            Email
            <input
              type="email"
              value={inquiry.email}
              onChange={(event) => update("email", event.target.value)}
              autoComplete="email"
              placeholder="procurement@company.com"
              className={fieldClassName}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email ? (
              <span className="text-xs text-primary">{errors.email}</span>
            ) : null}
          </label>
          <label className="grid gap-1.5 text-sm">
            <span>
              Phone <span className="text-white/40">(optional)</span>
            </span>
            <input
              type="tel"
              value={inquiry.phone}
              onChange={(event) => update("phone", event.target.value)}
              autoComplete="tel"
              placeholder="0800 000 0000"
              className={fieldClassName}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone ? (
              <span className="text-xs text-primary">{errors.phone}</span>
            ) : null}
          </label>
          <label className="grid gap-1.5 text-sm">
            <span>
              Company name <span className="text-white/40">(optional)</span>
            </span>
            <input
              value={inquiry.company}
              onChange={(event) => update("company", event.target.value)}
              autoComplete="organization"
              placeholder="e.g. Acme Limited"
              className={fieldClassName}
              aria-invalid={Boolean(errors.company)}
            />
            {errors.company ? (
              <span className="text-xs text-primary">{errors.company}</span>
            ) : null}
          </label>
          <div className="grid gap-1.5 text-sm">
            <label htmlFor="hearAboutUs">How did you hear about us?</label>
            <Select
              modal={false}
              value={inquiry.hearAboutUs || null}
              onValueChange={(value) => {
                if (value != null) update("hearAboutUs", value);
              }}
            >
              <SelectTrigger
                id="hearAboutUs"
                aria-invalid={Boolean(errors.hearAboutUs)}
                className={selectTriggerClassName}
              >
                <SelectValue placeholder="Select an option">
                  {HEAR_ABOUT_US.find(
                    (source) => source.value === inquiry.hearAboutUs,
                  )?.label || null}
                </SelectValue>
              </SelectTrigger>
              <SelectContent
                align="start"
                side="bottom"
                sideOffset={6}
                alignItemWithTrigger={false}
                className={selectContentClassName}
              >
                {HEAR_ABOUT_US.map((source) => (
                  <SelectItem
                    key={source.value}
                    value={source.value}
                    className="rounded-[8px] py-2 text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-highlighted:bg-white/10"
                  >
                    {source.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.hearAboutUs ? (
              <span className="text-xs text-primary">{errors.hearAboutUs}</span>
            ) : null}
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-6 text-white/70">
            <Checkbox
              id="newsletter"
              checked={inquiry.newsletter}
              onCheckedChange={(checked) =>
                setInquiry((current) => ({
                  ...current,
                  newsletter: checked === true,
                }))
              }
              className="mt-1 border-white/20 bg-transparent"
            />
            I'd like to receive occasional promotional emails and offers.
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex h-11 cursor-pointer items-center justify-center rounded-[10px] bg-primary text-sm font-medium text-white hover:bg-[#e56000] disabled:opacity-60"
          >
            {submitting ? (
              <CircleNotch className="size-5 animate-spin" weight="bold" />
            ) : (
              "Send an inquiry"
            )}
          </button>
          <p className="text-[13px] leading-5 text-white/50">
            By submitting, you agree to our{" "}
            <Link to="/terms" className="underline hover:text-white">
              Terms of use
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="underline hover:text-white">
              Privacy policy
            </Link>
            .
          </p>
        </form>
      </motion.div>
      <InquirySuccessModal
        open={sent}
        email={inquiry.email}
        onOpenChange={(open) => {
          if (open) return;
          setSent(false);
          setInquiry(emptyInquiry);
          setErrors({});
        }}
      />
      <InquiryErrorModal
        open={requestFailed}
        onOpenChange={(open) => {
          if (!open) setRequestFailed(false);
        }}
      />
    </div>
  );
}
