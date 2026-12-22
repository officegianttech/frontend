import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { GlobeSimple } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { homeCategories, marketplacePath } from "@/features/home/data";
import {
  ease,
  marketplaceViewport,
} from "@/features/marketplace/lib/motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { corporateUrl } from "@/shared/lib/apps";

const shop = [
  { label: "All supplies", to: "/" },
  { label: "Deals", to: "/?sort=deals" },
  { label: "Best sellers", to: "/?sort=best-sellers" },
  { label: "New arrivals", to: "/?sort=new" },
  { label: "Brands", to: "/?sort=brands" },
  { label: "Track orders", to: "/track-orders" },
];

const company = [
  { label: "About", href: corporateUrl("/about") },
  { label: "Contact", href: corporateUrl("/contact") },
  { label: "Support", href: corporateUrl("/support") },
  { label: "Book a demo", href: corporateUrl("/book-a-demo") },
];

const account = [
  { label: "Account", to: "/account" },
  { label: "Orders", to: "/orders" },
  { label: "Favourites", to: "/favorites" },
  { label: "Sign in", to: "/login" },
];

const legal = [
  { label: "Terms", href: corporateUrl("/terms") },
  { label: "Privacy", href: corporateUrl("/privacy") },
  { label: "Cookies", href: corporateUrl("/cookies") },
];

const languages = [{ value: "en", label: "English" }];

const footerColumns = [
  { title: "Shop", links: shop },
  {
    title: "Categories",
    links: homeCategories.map((item) => ({
      label: item.name,
      to: marketplacePath(item.slug),
    })),
  },
  { title: "Account", links: account },
  { title: "Company", links: company },
];

const linkClassName =
  "text-sm text-white/70 transition-colors hover:text-primary";

export function MarketplaceFooter() {
  const reduceMotion = useReducedMotion();
  const [language, setLanguage] = useState("en");

  return (
    <footer className="border-t border-white/10 bg-navy text-white">
      <div className="border-t border-white/10">
        <motion.div
          className="mx-auto grid max-w-marketplace grid-cols-1 gap-10 px-4 py-10 md:px-6 lg:grid-cols-[auto_1fr_auto] lg:items-start"
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={marketplaceViewport}
          transition={{ duration: 0.6, delay: 0.06, ease }}
        >
          <div className="hidden space-y-4 lg:block lg:max-w-64">
            <FooterContact />
          </div>
          <Accordion
            multiple
            className="border-t border-white/10 lg:hidden"
          >
            <AccordionItem value="Contact" className="border-white/10">
              <AccordionTrigger className="text-white">Contact</AccordionTrigger>
              <AccordionContent>
                <FooterContact />
              </AccordionContent>
            </AccordionItem>
            {footerColumns.map((column) => (
              <AccordionItem
                key={column.title}
                value={column.title}
                className="border-white/10"
              >
                <AccordionTrigger className="text-white">
                  {column.title}
                </AccordionTrigger>
                <AccordionContent>
                  <FooterLinks links={column.links} />
                </AccordionContent>
              </AccordionItem>
            ))}
            <AccordionItem value="Language" className="border-white/10">
              <AccordionTrigger className="text-white">Language</AccordionTrigger>
              <AccordionContent>
                <LanguageSelect
                  value={language}
                  onValueChange={setLanguage}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <div className="hidden justify-center lg:flex">
            <div className="grid grid-cols-4 gap-x-16">
              {footerColumns.map((column) => (
                <FooterColumn
                  key={column.title}
                  title={column.title}
                  links={column.links}
                />
              ))}
            </div>
          </div>
          <div className="hidden lg:block lg:justify-self-end">
            <LanguageSelect
              showLabel
              value={language}
              onValueChange={setLanguage}
            />
          </div>
        </motion.div>
      </div>
      <div className="border-t border-white/10">
        <motion.div
          className="mx-auto flex max-w-marketplace flex-col items-center gap-6 px-4 py-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left md:px-6"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={marketplaceViewport}
          transition={{ duration: 0.5, delay: 0.1, ease }}
        >
          <p className="text-sm text-white/70">
            © 2026 Office Giant. All rights reserved.
          </p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legal.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={linkClassName}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </footer>
  );
}

function LanguageSelect({
  value,
  onValueChange,
  showLabel = false,
}: {
  value: string;
  onValueChange: (value: string) => void;
  showLabel?: boolean;
}) {
  const label =
    languages.find((item) => item.value === value)?.label ?? "English";

  return (
    <div>
      {showLabel ? (
        <p className="text-sm font-medium text-white">Language</p>
      ) : null}
      <Select
        modal={false}
        value={value}
        onValueChange={(next) => {
          if (next != null) onValueChange(next);
        }}
      >
        <SelectTrigger
          type="button"
          size="sm"
          aria-label="Language"
          className={`${showLabel ? "mt-4" : ""} w-auto gap-2 rounded-[10px] border-white/20 px-3 text-white hover:bg-white/10`}
        >
          <GlobeSimple className="size-4 text-white" weight="regular" />
          <SelectValue>{label}</SelectValue>
        </SelectTrigger>
        <SelectContent align="end" alignItemWithTrigger={false} className="min-w-40">
          {languages.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function FooterContact() {
  return (
    <div className="space-y-4 text-sm leading-6 text-white/70">
      <p>
        Office Giant Technologies Ltd
        <br />
        31 Tyota Pagoda Mall, Admiralty Way
        <br />
        Lekki Phase 1, Lagos
      </p>
      <p>
        <a
          href="mailto:info@officegiant.app"
          className="transition-colors hover:text-primary"
        >
          info@officegiant.app
        </a>
        <br />
        <a
          href="tel:+23418882200"
          className="transition-colors hover:text-primary"
        >
          +234 1 888 2200
        </a>
      </p>
    </div>
  );
}

type FooterLink = { label: string; to?: string; href?: string };

function FooterLinks({ links }: { links: FooterLink[] }) {
  return (
    <ul className="space-y-2.5">
      {links.map((link) => (
        <li key={link.href ?? link.to}>
          {link.href ? (
            <a href={link.href} className={`${linkClassName} whitespace-nowrap`}>
              {link.label}
            </a>
          ) : (
            <Link
              to={link.to!}
              className={`${linkClassName} whitespace-nowrap`}
            >
              {link.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: FooterLink[];
}) {
  return (
    <div>
      <p className="text-sm font-medium text-white">{title}</p>
      <div className="mt-4">
        <FooterLinks links={links} />
      </div>
    </div>
  );
}
