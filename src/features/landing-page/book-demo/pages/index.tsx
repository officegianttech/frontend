import { Hero } from "@/features/landing-page/book-demo/components/hero";
import { OtherWays } from "@/features/landing-page/book-demo/components/other-ways";
import { SiteLayout } from "@/features/landing-page/components/site-layout";
import { Faq } from "@/features/landing-page/home/components/faq";

export function BookDemoPage() {
  return (
    <SiteLayout variant="ink">
      <Hero />
      <OtherWays />
      <Faq ctaTo="#inquiry" ctaLabel="Send an inquiry" />
    </SiteLayout>
  );
}
