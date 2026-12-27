import { useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  getAuthErrorMessage,
  isEmailUnverifiedError,
  sessionQueryKey,
  useCurrentSession,
} from "@/features/auth/services";
import type { AuthUser } from "@/features/auth/types";
import { useMarketplaceCart } from "@/features/marketplace/context/cart-context";
import { ease } from "@/features/marketplace/lib/motion";
import { useCreateMarketplaceCheckout } from "@/features/marketplace/services/checkout";
import { AddressAutocomplete } from "@/shared/components/address-autocomplete";
import type { SelectedPlaceAddress } from "@/shared/lib/google-maps";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";

export const CHECKOUT_FORM_ID = "checkout-form";

type CheckoutFields = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  notes: string;
};

const emptyFields: CheckoutFields = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  company: "",
  address: "",
  notes: "",
};

function contactFromUser(user: AuthUser | undefined): CheckoutFields {
  if (!user) return emptyFields;
  return {
    ...emptyFields,
    firstName: user.firstName.trim(),
    lastName: user.lastName.trim(),
    email: user.email.trim(),
    phone: user.phone?.trim() ?? "",
  };
}

export function MarketplaceCheckoutForm({
  onPayingChange,
}: {
  onPayingChange?: (paying: boolean) => void;
}) {
  const reduceMotion = useReducedMotion();
  const queryClient = useQueryClient();
  const session = useCurrentSession();
  const user = session.data?.user;
  const { lines } = useMarketplaceCart();
  const startCheckout = useCreateMarketplaceCheckout();
  const [place, setPlace] = useState<SelectedPlaceAddress | null>(null);
  const [fields, setFields] = useState<CheckoutFields>(() =>
    contactFromUser(user),
  );
  const seededUserId = useRef(user?.id ?? null);

  useEffect(() => {
    if (!user || seededUserId.current === user.id) return;
    seededUserId.current = user.id;
    setFields(contactFromUser(user));
  }, [user]);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFields, string>>>(
    {},
  );
  function update(field: keyof CheckoutFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const next: Partial<Record<keyof CheckoutFields, string>> = {};
    if (!fields.firstName.trim()) next.firstName = "Enter a first name.";
    if (!fields.lastName.trim()) next.lastName = "Enter a last name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
      next.email = "Enter an email.";
    }
    if (fields.phone.replace(/\D/g, "").length < 10) {
      next.phone = "Enter a phone number.";
    }
    if (!place || !fields.address.trim()) {
      next.address = "Choose a delivery address from the suggestions.";
    }
    return next;
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    const firstError = Object.keys(next)[0];
    if (firstError) {
      toast.error("Please fill in the required information.");
      document.getElementById(`checkout-${firstError}`)?.focus();
      return;
    }
    if (!place) return;

    onPayingChange?.(true);
    startCheckout.mutate(
      {
        lines: lines.map((line) => ({
          productId: line.product.id,
          quantity: line.quantity,
        })),
        firstName: fields.firstName.trim(),
        lastName: fields.lastName.trim(),
        email: fields.email.trim(),
        phone: fields.phone.trim(),
        company: fields.company.trim(),
        notes: fields.notes.trim(),
        address: {
          label: place.formattedAddress,
          line1: place.formattedAddress,
          city: place.city ?? "",
          state: place.state ?? "",
          lat: place.lat,
          lng: place.lng,
        },
      },
      {
        onSuccess: (result) => {
          window.location.assign(result.authorizationUrl);
        },
        onError: (error) => {
          onPayingChange?.(false);
          if (isEmailUnverifiedError(error)) {
            void queryClient.invalidateQueries({ queryKey: sessionQueryKey });
            toast.error("Confirm your email to check out.");
            return;
          }
          toast.error(
            getAuthErrorMessage(error, "Could not start checkout."),
          );
        },
      },
    );
  }

  return (
    <motion.form
      id={CHECKOUT_FORM_ID}
      onSubmit={handleSubmit}
      className="space-y-6 md:space-y-8"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease }}
      noValidate
    >
      <section className="space-y-3 md:space-y-4">
        <h2 className="mb-4 text-sm font-medium tracking-[-0.03em] text-navy md:mb-6 md:text-base">
          Contact information
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <Field
            id="checkout-firstName"
            label="First name"
            autoComplete="given-name"
            placeholder="Enter your first name"
            value={fields.firstName}
            error={errors.firstName}
            onChange={(value) => update("firstName", value)}
          />
          <Field
            id="checkout-lastName"
            label="Last name"
            autoComplete="family-name"
            placeholder="Enter your last name"
            value={fields.lastName}
            error={errors.lastName}
            onChange={(value) => update("lastName", value)}
          />
        </div>
        <Field
          id="checkout-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          value={fields.email}
          error={errors.email}
          onChange={(value) => update("email", value)}
        />
        <Field
          id="checkout-phone"
          label="Phone"
          type="tel"
          autoComplete="tel"
          placeholder="Enter your phone number"
          value={fields.phone}
          error={errors.phone}
          onChange={(value) => update("phone", value)}
        />
        <Field
          id="checkout-company"
          label="Company"
          optional
          autoComplete="organization"
          placeholder="Enter your company name"
          value={fields.company}
          onChange={(value) => update("company", value)}
        />
      </section>

      <section className="space-y-3 border-t border-border pt-6 md:space-y-4 md:pt-8">
        <h2 className="mb-4 text-sm font-medium tracking-[-0.03em] text-navy md:mb-6 md:text-base">
          Delivery address
        </h2>
        <div className="grid gap-1.5">
          <Label htmlFor="checkout-address">
            Address
            <RequiredMark />
          </Label>
          <AddressAutocomplete
            id="checkout-address"
            value={fields.address}
            placeholder="Start typing an address"
            invalid={Boolean(errors.address)}
            onAddressChange={(address) => {
              setPlace(null);
              update("address", address);
            }}
            onPlaceSelect={(selected) => {
              setPlace(selected);
              update("address", selected.formattedAddress);
            }}
          />
          {/* {errors.address ? (
            <p className="text-xs text-destructive">{errors.address}</p>
          ) : null} */}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="checkout-notes">
            Delivery notes
            <span className="font-normal text-muted-foreground"> (optional)</span>
          </Label>
          <Textarea
            id="checkout-notes"
            value={fields.notes}
            onChange={(event) => update("notes", event.target.value)}
            rows={3}
            placeholder="Gate code, landmark, or how to find you"
          />
        </div>
      </section>
    </motion.form>
  );
}

function Field({
  id,
  label,
  optional,
  type = "text",
  autoComplete,
  placeholder,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  optional?: boolean;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>
        {label}
        {optional ? (
          <span className="font-normal text-muted-foreground"> (optional)</span>
        ) : (
          <RequiredMark />
        )}
      </Label>
      <Input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-required={!optional}
      />
      {/* {error ? <p className="text-xs text-destructive">{error}</p> : null} */}
    </div>
  );
}

function RequiredMark() {
  return (
    <span className="text-destructive" aria-hidden="true">
      *
    </span>
  );
}
