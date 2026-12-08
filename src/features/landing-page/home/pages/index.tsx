import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SiteLayout } from "@/features/landing-page/components/site-layout";
// import { BuyingSolo } from "@/features/landing-page/home/components/buying-solo";
// import { Categories } from "@/features/landing-page/home/components/categories";
// import { Companies } from "@/features/landing-page/home/components/companies";
import { Faq } from "@/features/landing-page/home/components/faq";
import { Hero } from "@/features/landing-page/home/components/hero";
import { Purchasing } from "@/features/landing-page/home/components/purchasing";
// import { SellAndDeliver } from "@/features/landing-page/home/components/sell-and-deliver";
import { Statement } from "@/features/landing-page/home/components/statement";
// import { Supplies } from "@/features/landing-page/home/components/supplies";

export function HomePage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const node = document.getElementById(hash.slice(1));
    node?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash]);

  return (
    <SiteLayout variant="ink">
      <Hero />
      <Purchasing />
      {/* <BuyingSolo /> */}
      <Statement />
      {/* <Companies /> */}
      {/* <Categories /> */}
      {/* <Supplies /> */}
      {/* <SellAndDeliver /> */}
      <Faq />
    </SiteLayout>
  );
}