import { AskSection } from "@/components/home/AskSection";
import { CloseSection } from "@/components/home/CloseSection";
import { FaqSection } from "@/components/home/FaqSection";
import { FilmStory } from "@/components/home/FilmStory";
import { FoodPriceSection } from "@/components/home/FoodPriceSection";
import { FoundersSection } from "@/components/home/FoundersSection";
import { OfferSection } from "@/components/home/OfferSection";
import { PartnersSection } from "@/components/home/PartnersSection";
import { ProfileCard } from "@/components/home/ProfileCard";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { TrustSection } from "@/components/home/TrustSection";
import { ValueSection } from "@/components/home/ValueSection";
import { ScarcityBar } from "@/components/sections/ScarcityBar";
import { StickyMobileCta } from "@/components/layout/StickyMobileCta";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import type { Metadata } from "next";

// Title/description/OG are inherited from the root layout; only the canonical
// is page-specific (a canonical in the layout would apply "/" to every route).
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// ScarcityBar reads the live waitlist count; prerendering would freeze it at
// build time and the client poll would later jump it to the real number.
export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <main className="flex-1">
        <FilmStory>
          <ProfileCard />
        </FilmStory>
        <AskSection />
        <ValueSection />
        <FoodPriceSection />
        <FoundersSection />
        <OfferSection />
        <ReviewsSection />
        <FaqSection />
        <PartnersSection />
        <TrustSection />
        <CloseSection>
          <ScarcityBar />
        </CloseSection>
      </main>
      <SiteFooter />
      <StickyMobileCta />
    </>
  );
}
