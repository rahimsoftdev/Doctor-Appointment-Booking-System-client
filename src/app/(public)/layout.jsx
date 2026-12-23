import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

// Shared layout for public pages (Home, Doctors, About, Contact, Login, Register)
export default function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
