import HeroSection from "@/components/home/HeroSection";
import SpecialtiesSection from "@/components/home/SpecialtiesSection";
import FeaturedDoctorsSection from "@/components/home/FeaturedDoctorsSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import FaqAndCtaSection from "@/components/home/FaqAndCtaSection";

// Public Home Page composed of modular sections
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedDoctorsSection />
      <SpecialtiesSection />
      <HowItWorksSection />
      <FaqAndCtaSection />
    </>
  );
}
