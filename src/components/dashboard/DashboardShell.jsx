"use client";

import { useState } from "react";
import Link from "next/link";
import { FaStethoscope } from "react-icons/fa";
import { FiMenu } from "react-icons/fi";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import ThemeToggle from "@/components/ui/ThemeToggle";

// Dashboard layout shell: mobile top navbar + separated DashboardSidebar + main content
export default function DashboardShell({ children }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground lg:flex">
      {/* Mobile & Tablet Top Navbar: Logo on left, Hamburger on right */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur-md lg:hidden">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <FaStethoscope className="h-4 w-4" />
          </span>
          <span>
            Medi<span className="text-primary">Care</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open sidebar menu"
            aria-expanded={isMobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-muted text-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
          >
            <FiMenu className="h-5 w-5" />
          </button>
        </div>
      </header>

      <DashboardSidebar
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Dashboard Content Area */}
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
