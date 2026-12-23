"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaStethoscope } from "react-icons/fa";
import {
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiHome,
  FiLogOut,
  FiMenu,
  FiUser,
  FiUserPlus,
  FiX,
} from "react-icons/fi";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/lib/auth";

const SIDEBAR_STORAGE_KEY = "medicare_sidebar_collapsed";
const SIDEBAR_EVENT = "medicare-sidebar-toggle";

// Dynamic sidebar links per authenticated role
const ROLE_NAV_LINKS = {
  patient: [
    { label: "Overview", href: "/dashboard/patient", icon: FiHome },
    {
      label: "My Appointments",
      href: "/dashboard/patient/appointments",
      icon: FiCalendar,
    },
    {
      label: "Become a Doctor",
      href: "/dashboard/patient/become-doctor",
      icon: FiUserPlus,
    },
  ],
  doctor: [{ label: "Overview", href: "/dashboard/doctor", icon: FiHome }],
  admin: [{ label: "Overview", href: "/dashboard/admin", icon: FiHome }],
};

function subscribeSidebarState(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(SIDEBAR_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SIDEBAR_EVENT, callback);
  };
}

function getSidebarCollapsedSnapshot() {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getSidebarServerSnapshot() {
  return false;
}

// Responsive dashboard layout shell: collapsible desktop sidebar + mobile top navbar drawer
export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const isCollapsed = useSyncExternalStore(
    subscribeSidebarState,
    getSidebarCollapsedSnapshot,
    getSidebarServerSnapshot
  );

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const role = user?.role || "patient";
  const navLinks = ROLE_NAV_LINKS[role] || ROLE_NAV_LINKS.patient;
  const roleLabel = ROLE_LABELS[role] || "User";

  // Close mobile drawer on Escape key press
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  // Persist desktop sidebar collapse state across page reloads
  const handleToggleCollapse = () => {
    try {
      const next = !isCollapsed;
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      window.dispatchEvent(new Event(SIDEBAR_EVENT));
    } catch {
      // Ignore storage errors in restricted environments
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setIsMobileMenuOpen(false);
    await logout();
    setIsLoggingOut(false);
    router.replace("/login");
    router.refresh();
  };

  const isLinkActive = (href) => {
    const roleOverviewHref = `/dashboard/${role}`;
    if (href === roleOverviewHref) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavItems = (collapsedView, onItemClick) => (
    <ul className="space-y-1.5">
      {navLinks.map((item) => {
        const Icon = item.icon;
        const active = isLinkActive(item.href);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onItemClick}
              title={collapsedView ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={`flex items-center rounded-xl py-2.5 text-sm font-medium transition-colors ${
                collapsedView ? "justify-center px-2.5" : "gap-3 px-3.5"
              } ${
                active
                  ? "bg-primary-soft text-primary font-semibold"
                  : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsedView && <span className="truncate">{item.label}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  const renderUserProfile = (collapsedView) => (
    <div
      className={`flex items-center rounded-2xl border border-border bg-background p-2.5 ${
        collapsedView ? "justify-center" : "gap-3"
      }`}
    >
      {user?.image ? (
        <Image
          src={user.image}
          alt={user.name || "User profile photo"}
          width={36}
          height={36}
          unoptimized
          className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
        />
      ) : (
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary-soft text-secondary">
          <FiUser className="h-4 w-4" />
        </span>
      )}

      {!collapsedView && (
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {user?.name || "User"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {user?.email}
          </p>
        </div>
      )}
    </div>
  );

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

      {/* Mobile & Tablet Slide-over Sidebar Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
          />
          <aside
            aria-label="Mobile dashboard sidebar"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-xl"
          >
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                  <FaStethoscope className="h-4 w-4" />
                </span>
                <span>
                  Medi<span className="text-primary">Care</span>
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close sidebar menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-muted text-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3.5 py-4">
              <div className="mb-3 px-2">
                <span className="inline-flex items-center rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                  {roleLabel} Panel
                </span>
              </div>
              {renderNavItems(false, () => setIsMobileMenuOpen(false))}
            </div>

            <div className="space-y-3 border-t border-border p-3.5">
              {renderUserProfile(false)}

              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <FiHome className="h-3.5 w-3.5" />
                  <span>Home</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-red-500/50 hover:text-red-500 disabled:opacity-60 cursor-pointer"
                >
                  <FiLogOut className="h-3.5 w-3.5" />
                  <span>{isLoggingOut ? "Wait..." : "Logout"}</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Dashboard sidebar"
        className={`hidden shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        {/* Sidebar Header: Brand + Collapse Toggle */}
        <div
          className={`flex h-16 items-center border-b border-border px-3.5 ${
            isCollapsed ? "justify-center gap-1" : "justify-between"
          }`}
        >
          <Link
            href="/"
            title="MediCare Home"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <FaStethoscope className="h-4 w-4" />
            </span>
            {!isCollapsed && (
              <span>
                Medi<span className="text-primary">Care</span>
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={handleToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-muted text-muted-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
          >
            {isCollapsed ? (
              <FiChevronRight className="h-4 w-4" />
            ) : (
              <FiChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Dynamic Role Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4">
          {!isCollapsed && (
            <div className="mb-3 px-2">
              <span className="inline-flex items-center rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                {roleLabel} Panel
              </span>
            </div>
          )}
          {renderNavItems(isCollapsed)}
        </div>

        {/* Sidebar Footer: Theme, Home, User Summary, Logout */}
        <div className="space-y-2.5 border-t border-border p-3">
          <div
            className={`flex items-center ${
              isCollapsed ? "justify-center" : "justify-between px-1"
            }`}
          >
            {!isCollapsed && (
              <span className="text-xs font-medium text-muted-foreground">
                Appearance
              </span>
            )}
            <ThemeToggle />
          </div>

          {renderUserProfile(isCollapsed)}

          <div
            className={`flex gap-2 ${
              isCollapsed ? "flex-col items-center" : "items-center"
            }`}
          >
            <Link
              href="/"
              title="Back to Home"
              className={`inline-flex items-center justify-center rounded-xl border border-border bg-background py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary ${
                isCollapsed ? "h-9 w-9 px-0" : "flex-1 gap-1.5 px-3"
              }`}
            >
              <FiHome className="h-3.5 w-3.5 shrink-0" />
              {!isCollapsed && <span>Home</span>}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              title="Logout"
              className={`inline-flex items-center justify-center rounded-xl border border-border bg-background py-2 text-xs font-semibold text-foreground transition-colors hover:border-red-500/50 hover:text-red-500 disabled:opacity-60 cursor-pointer ${
                isCollapsed ? "h-9 w-9 px-0" : "flex-1 gap-1.5 px-3"
              }`}
            >
              <FiLogOut className="h-3.5 w-3.5 shrink-0" />
              {!isCollapsed && (
                <span>{isLoggingOut ? "Wait..." : "Logout"}</span>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Dashboard Content Area */}
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
