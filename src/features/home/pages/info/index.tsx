import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { homeQuestions } from "@/features/home/data";
import { SiteLayout } from "@/features/landing-page/components/site-layout";

const guides = [
  { label: "Buying solo", to: "/#solo" },
  { label: "Buying for a company", to: "/#companies" },
  { label: "Selling supplies", to: "/#sell" },
  { label: "Delivering orders", to: "/#ride" },
];

function InfoPage({
  title,
  lede,
  children,
}: {
  title: string;
  lede: string;
  children?: ReactNode;
}) {
  return (
    <SiteLayout mainClassName="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-normal tracking-[-0.03em]">{title}</h1>
      <p className="mt-4 text-base leading-7 text-muted-foreground">{lede}</p>
      {children}
    </SiteLayout>
  );
}

export function AboutPage() {
  return (
    <InfoPage
      title="About"
      lede="Office Giant is a marketplace for office supplies in Nigeria. A person buys for themselves. A company requests, approves, and receives an invoice. Suppliers list the products. Riders deliver the orders."
    />
  );
}

export function ContactPage() {
  return (
    <InfoPage
      title="Contact"
      lede="A company that wants an account books a demo. Someone with an order already placed starts with support."
    >
      <ul className="mt-8 space-y-3 text-sm font-medium">
        <li>
          <Link to="/book-a-demo" className="hover:text-primary">
            Book a demo
          </Link>
        </li>
        <li>
          <Link to="/support" className="hover:text-primary">
            Support
          </Link>
        </li>
      </ul>
    </InfoPage>
  );
}

export function GuidesPage() {
  return (
    <InfoPage
      title="Guides"
      lede="Practical notes for the four ways people use Office Giant."
    >
      <ul className="mt-8 space-y-3 text-sm font-medium">
        {guides.map((guide) => (
          <li key={guide.label}>
            <Link to={guide.to} className="hover:text-primary">
              {guide.label}
            </Link>
          </li>
        ))}
      </ul>
    </InfoPage>
  );
}

export function BlogPage() {
  return (
    <InfoPage
      title="Blog"
      lede="Writing on buying, selling, and delivery will be published here."
    />
  );
}

export function PrivacyPolicyPage() {
  return (
    <InfoPage
      title="Privacy policy"
      lede="An account is used to place an order and deliver it to the address given. A company account also records who requested the order and who approved it."
    />
  );
}

export function CookiesPage() {
  return (
    <InfoPage
      title="Cookies"
      lede="A session cookie keeps you signed in. This browser also stores the shop cart on the device. We do not use that to advertise to you."
    />
  );
}

export function TermsOfUsePage() {
  return (
    <InfoPage
      title="Terms of use"
      lede="A personal order is paid at checkout. A company order is purchased once it is approved, and the business is invoiced for it. Suppliers list products. Riders deliver those orders."
    />
  );
}

export function CustomerSupportPage() {
  return (
    <InfoPage
      title="Support"
      lede="Answers to the questions people ask before and after an order."
    >
      <div className="mt-10 divide-y border-y">
        {homeQuestions.map((item) => (
          <div key={item.q} className="py-5">
            <h2 className="text-base font-medium">{item.q}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {item.a}
            </p>
          </div>
        ))}
      </div>
    </InfoPage>
  );
}
