import HeroSection from "./component/HeroSection";
import SpecialtiesSection from "./component/SpecialtiesSection";
import FeaturedDoctorsSection from "./component/FeaturedDoctorsSection";
import HowItWorksSection from "./component/HowItWorksSection";
import FaqAndCtaSection from "./component/FaqAndCtaSection";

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
