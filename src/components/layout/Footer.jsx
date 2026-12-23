import Link from "next/link";
import {
  FaFacebook,
  FaGithub,
  FaLinkedin,
  FaStethoscope,
} from "react-icons/fa";
import { FiGlobe, FiMail, FiPhone } from "react-icons/fi";

// Quick navigation links shown in the footer
const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Find Doctors", href: "/doctors" },
  { label: "About", href: "/about" },
  { label: "Login", href: "/login" },
  { label: "Register", href: "/register" },
];

// External social and portfolio profiles with React Icons
const SOCIAL_LINKS = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/rahimsoftdev/",
    icon: FaLinkedin,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/rahimsoftdev",
    icon: FaFacebook,
  },
  {
    label: "Portfolio Website",
    href: "https://rahimsoftdev.vercel.app/",
    icon: FiGlobe,
  },
  {
    label: "GitHub",
    href: "https://github.com/rahimsoftdev",
    icon: FaGithub,
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface text-foreground">
      {/* Main footer grid: 1 col mobile -> 2 cols tablet -> 4 cols desktop */}
      <div className="app-container py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {/* Column 1: Brand summary */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-foreground"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <FaStethoscope className="h-4 w-4" />
              </span>
              <span>
                Medi<span className="text-primary">Care</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Trusted doctor appointment booking platform. Find verified
              specialists, pick available slots without double booking, and pay
              securely online.
            </p>
          </div>

          {/* Column 2: Quick links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Direct contact details */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Contact Us
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link
                  href="mailto:webdesignrahim4061@gmail.com"
                  className="inline-flex items-center gap-2.5 break-all text-muted-foreground transition-colors hover:text-primary"
                >
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <FiMail className="h-4 w-4" />
                  </span>
                  <span>webdesignrahim4061@gmail.com</span>
                </Link>
              </li>
              <li>
                <Link
                  href="tel:+8801873135444"
                  className="inline-flex items-center gap-2.5 text-muted-foreground transition-colors hover:text-primary"
                >
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary-soft text-secondary">
                    <FiPhone className="h-4 w-4" />
                  </span>
                  <span>+8801873135444</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Social & developer links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Connect With Us
            </h3>
            <p className="mt-4 text-sm text-muted-foreground">
              Follow updates or explore more projects:
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    title={item.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-muted text-foreground transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary"
                  >
                    <Icon className="h-4 w-4" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom copyright bar */}
      <div className="border-t border-border bg-surface-muted/50">
        <div className="app-container flex flex-col items-center justify-between gap-2 py-4 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <p>© 2026 MediCare. All rights reserved.</p>
          <p>Doctor Appointment Booking System</p>
        </div>
      </div>
    </footer>
  );
}
