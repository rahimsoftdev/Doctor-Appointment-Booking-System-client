import AboutHeroSection from "./component/AboutHeroSection";
import AboutCommitmentSection from "./component/AboutCommitmentSection";
import AboutTrustSection from "./component/AboutTrustSection";

export const metadata = {
  title: "About MediCare | Trusted Doctor Appointment Platform",
  description:
    "Learn how MediCare makes booking verified specialists simple, transparent, and stress-free for patients and clinics.",
};

// About page composed of modular sections
export default function AboutPage() {
  return (
    <>
      <AboutHeroSection />
      <AboutCommitmentSection />
      <AboutTrustSection />
    </>
  );
}
