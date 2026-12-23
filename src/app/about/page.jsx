import AboutHeroSection from "@/components/about/AboutHeroSection";
import AboutCommitmentSection from "@/components/about/AboutCommitmentSection";
import AboutTrustSection from "@/components/about/AboutTrustSection";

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
