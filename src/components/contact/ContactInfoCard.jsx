import Link from "next/link";
import { FiClock, FiMail, FiPhone } from "react-icons/fi";
import { CONTACT_DETAILS, SOCIAL_LINKS } from "@/lib/contactInfo";

// Left column inside the unified Contact card: phone, email, hours & social links
export default function ContactInfoCard() {
  return (
    <div className="flex h-full flex-col justify-between border-b border-border bg-surface-muted/50 p-6 sm:p-8 lg:border-r lg:border-b-0 lg:p-10">
      <div>
        <div className="text-center lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Direct Support
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-foreground">
            Contact Information
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Reach out to our care desk by phone or email for appointment help
            and clinic inquiries.
          </p>
        </div>

        {/* Clean borderless contact rows with soft icon badges */}
        <ul className="mt-8 space-y-5">
          <li>
            <Link
              href={CONTACT_DETAILS.phoneHref}
              className="group flex items-center gap-4 transition-colors"
            >
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary-soft text-secondary transition-colors group-hover:bg-secondary group-hover:text-secondary-foreground">
                <FiPhone className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-xs font-medium text-muted-foreground">
                  Phone Number
                </span>
                <span className="text-sm font-semibold text-foreground group-hover:text-primary sm:text-base">
                  {CONTACT_DETAILS.phone}
                </span>
              </div>
            </Link>
          </li>

          <li>
            <Link
              href={CONTACT_DETAILS.emailHref}
              className="group flex items-center gap-4 transition-colors"
            >
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <FiMail className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-xs font-medium text-muted-foreground">
                  Email Address
                </span>
                <span className="block truncate text-sm font-semibold text-foreground group-hover:text-primary sm:text-base">
                  {CONTACT_DETAILS.email}
                </span>
              </div>
            </Link>
          </li>

          <li className="flex items-center gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-primary border border-border">
              <FiClock className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <span className="block text-xs font-medium text-muted-foreground">
                Support Hours
              </span>
              <span className="text-sm font-semibold text-foreground sm:text-base">
                {CONTACT_DETAILS.supportHours}
              </span>
            </div>
          </li>
        </ul>
      </div>

      {/* Neat 2x2 social links grid so no button wraps alone */}
      <div className="mt-8 border-t border-border pt-6 text-center lg:text-left">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Connect With Us
        </p>
        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          {SOCIAL_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary sm:text-sm"
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
