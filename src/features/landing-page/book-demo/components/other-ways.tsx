import type { Icon } from "@phosphor-icons/react";
import {
  FacebookLogo,
  InstagramLogo,
  LinkedinLogo,
  XLogo,
} from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { ease } from "@/features/landing-page/home/lib/motion";

type SocialLink = { label: string; href: string; Icon: Icon };

type ConnectCard =
  | {
      title: string;
      body: string;
      href: string;
      label: string;
    }
  | {
      title: string;
      body: string;
      socials: SocialLink[];
    };

const otherWays: ConnectCard[] = [
  {
    title: "Email us directly",
    body: "For questions, partnerships, or anything else",
    href: "mailto:info@officegiant.app",
    label: "info@officegiant.app",
  },
  {
    title: "Live chat",
    body: "Talk to the team in real time during business hours",
    href: "https://whatsapp.com/officegiant",
    label: "whatsapp.com/officegiant",
  },
  {
    title: "Follow along",
    body: "Product updates, tips, and behind the scenes",
    socials: [
      { label: "X", href: "https://x.com/officegiant", Icon: XLogo },
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/company/officegiant",
        Icon: LinkedinLogo,
      },
      {
        label: "Instagram",
        href: "https://www.instagram.com/officegiant",
        Icon: InstagramLogo,
      },
      {
        label: "Facebook",
        href: "https://www.facebook.com/officegiant",
        Icon: FacebookLogo,
      },
    ],
  },
];

export function OtherWays() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-t">
      <div className="mx-auto max-w-[900px] px-4 py-24 md:px-10">
        <motion.h2
          className="text-center text-4xl font-normal tracking-[-0.03em] text-balance sm:text-5xl sm:leading-[1.15]"
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.7 }}
          transition={{ duration: 0.7, delay: 0.06, ease }}
        >
          Prefer a different way to connect?
        </motion.h2>
        <div className="mt-[60px] grid gap-3 md:grid-cols-3">
          {otherWays.map((item, index) => (
            <motion.div
              key={item.title}
              className="flex flex-col gap-3 rounded-xl bg-[#fafafa] p-6"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{
                duration: 0.55,
                delay: 0.1 + index * 0.08,
                ease,
              }}
            >
              <h3 className="text-lg font-medium leading-[1.2]">{item.title}</h3>
              <p className="text-sm leading-[1.3] text-black/50">{item.body}</p>
              {"socials" in item ? (
                <div className="flex items-center gap-3 mt-1">
                  {item.socials.map(({ label, href, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label}
                      className="text-[#006092] hover:text-navy"
                    >
                      <Icon className="size-4.5" weight="regular" />
                    </a>
                  ))}
                </div>
              ) : (
                <a
                  href={item.href}
                  className="text-base font-medium text-[#006092] hover:text-navy"
                  {...(item.href.startsWith("http")
                    ? { target: "_blank", rel: "noreferrer" }
                    : {})}
                >
                  {item.label}
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
