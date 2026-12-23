import ContactHeroSection from "@/components/contact/ContactHeroSection";
import ContactInfoCard from "@/components/contact/ContactInfoCard";
import ContactForm from "@/components/contact/ContactForm";

export const metadata = {
  title: "Contact Us | MediCare",
  description:
    "Reach out to MediCare by phone, email, or message for appointment support and clinic inquiries.",
};

// Contact Us page composed of modular sections
export default function ContactPage() {
  return (
    <>
      <ContactHeroSection />

      <section className="section-gap bg-background">
        <div className="app-container">
          {/* Unified equal-height split card */}
          <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <ContactInfoCard />
              </div>
              <div className="lg:col-span-7">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
