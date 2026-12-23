import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

// Shared layout for public pages (Home, Doctors, About, Contact, Login, Register)
export default function PublicLayout({ children }) {
  return (
    <>
      <Suspense
        fallback={
          <div className="h-16 border-b border-border bg-surface sm:h-18" />
        }
      >
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
