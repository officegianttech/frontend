import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { Logo } from "@/shared/components/brand/logo";
import { ease } from "@/features/landing-page/home/lib/motion";

const legal = [
  { label: "Privacy policy", to: "/privacy" },
  { label: "Terms of use", to: "/terms" },
];

const columns = [
  {
    title: "Product",
    links: [
      { label: "Marketplace", to: "/marketplace" },
      { label: "Companies", to: "/#companies" },
      { label: "Vendors", to: "/#sell" },
      { label: "Riders", to: "/#ride" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "Book a demo", to: "/book-a-demo" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Guides", to: "/guides" },
      { label: "Blog", to: "/blog" },
      { label: "Support", to: "/support" },
    ],
  },
];

type SiteFooterProps = {
  variant?: "paper" | "ink";
};

export function SiteFooter({ variant = "paper" }: SiteFooterProps) {
  const ink = variant === "ink";
  const reduceMotion = useReducedMotion();

  if (ink) {
    return (
      <footer className="border-b border-white/10 bg-navy text-white">
        <section className="relative overflow-hidden">
          <div className="px-4">
            <div className="relative mx-auto max-w-7xl border-x border-white/10">
              <div className="mx-auto max-w-3xl px-4 pt-28 pb-16 text-center md:px-10">
                <motion.h2
                  className="text-4xl font-normal tracking-[-0.03em] text-balance sm:text-5xl sm:leading-[1.15]"
                  initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.7, delay: 0.06, ease }}
                >
                  One marketplace, <br /> personal and corporate orders.
                </motion.h2>
                <motion.p
                  className="mx-auto mt-4 max-w-xl text-balance text-base leading-7 text-white/70 sm:text-wrap"
                  initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.7 }}
                  transition={{ duration: 0.7, delay: 0.14, ease }}
                >
                  Place your own order with a personal account,{" "}
                  <br className="hidden sm:block" />
                  or purchase for the company with a corporate account.
                </motion.p>
                <motion.div
                  className="mt-8 flex flex-wrap items-center justify-center gap-3"
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.8 }}
                  transition={{ duration: 0.6, delay: 0.22, ease }}
                >
                  <Link
                    to="/marketplace"
                    className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-[#e56000]"
                  >
                    Create account
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </section>
        <div className="px-4 text-navy">
          <div className="mx-auto max-w-7xl border-x border-white/10 px-4 pt-2 pb-12 md:px-10 md:pb-16">
            <motion.div
              className="rounded-xl bg-white px-6 py-10 sm:px-10 sm:py-12"
              initial={
                reduceMotion ? false : { opacity: 0, y: 40, scale: 0.98 }
              }
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8, delay: 0.08, ease }}
            >
              <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.8 }}
                  transition={{ duration: 0.55, delay: 0.16, ease }}
                >
                  <Logo />
                </motion.div>
                <div className="grid gap-10 sm:grid-cols-3 sm:gap-16">
                  {columns.map((column, index) => (
                    <motion.div
                      key={column.title}
                      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{
                        duration: 0.55,
                        delay: 0.2 + index * 0.08,
                        ease,
                      }}
                    >
                      <p className="text-xs font-medium text-muted-foreground">
                        {column.title}
                      </p>
                      <ul className="mt-4 space-y-3">
                        {column.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              to={link.to}
                              className="text-sm font-medium transition-colors hover:text-primary"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ))}
                </div>
              </div>
              <motion.div
                className="mt-16 h-px origin-left bg-border sm:mt-20"
                initial={reduceMotion ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.7, delay: 0.12, ease }}
              />
              <div className="mt-10 flex flex-col gap-8 sm:mt-10 lg:flex-row lg:items-end lg:justify-between">
                <motion.p
                  className="max-w-md text-4xl font-normal tracking-[-0.03em] text-balance sm:text-5xl sm:leading-[1.05] lg:text-wrap"
                  initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.7, delay: 0.16, ease }}
                >
                  A modern workspace for clear, connected workflows
                </motion.p>
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.8 }}
                  transition={{ duration: 0.6, delay: 0.24, ease }}
                >
                  <Link
                    to="/marketplace"
                    className="inline-flex h-11 shrink-0 items-center rounded-[10px] bg-navy px-4 text-sm font-medium text-white transition-colors hover:bg-[#02364f]"
                  >
                    Create account
                  </Link>
                </motion.div>
              </div>
              <motion.div
                className="mt-10 h-px origin-left bg-border"
                initial={reduceMotion ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.7, delay: 0.08, ease }}
              />
              <motion.div
                className="mt-6 flex items-center justify-between gap-4"
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.55, delay: 0.16, ease }}
              >
                <p className="min-w-0 text-sm text-muted-foreground">
                  © 2026 Office Giant - All rights reserved.
                </p>
                <ul className="flex shrink-0 items-center gap-4">
                  {legal.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className="text-sm text-muted-foreground transition-colors hover:text-navy"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div
          className="space-y-3"
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.55, ease }}
        >
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Office supplies for people and companies in Nigeria.
          </p>
        </motion.div>
        {columns.map((column, index) => (
          <motion.div
            key={column.title}
            className="space-y-3"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.55, delay: 0.08 + index * 0.08, ease }}
          >
            <p className="text-sm font-medium">{column.title}</p>
            <ul className="space-y-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-muted-foreground transition-colors hover:text-navy"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </footer>
  );
}
