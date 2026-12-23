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
  FiClock,
  FiCreditCard,
  FiFileText,
  FiHome,
  FiLogOut,
  FiSettings,
  FiUser,
  FiUserCheck,
  FiUserPlus,
  FiUsers,
  FiX,
} from "react-icons/fi";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/lib/auth";

const SIDEBAR_STORAGE_KEY = "medicare_sidebar_collapsed";
const SIDEBAR_EVENT = "medicare-sidebar-toggle";

// Dynamic sidebar navigation items per authenticated role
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
    {
      label: "Settings",
      href: "/dashboard/patient/settings",
      icon: FiSettings,
    },
  ],
  doctor: [
    { label: "Overview", href: "/dashboard/doctor", icon: FiHome },
    {
      label: "Appointments",
      href: "/dashboard/doctor/appointments",
      icon: FiCalendar,
    },
    {
      label: "My Schedule",
      href: "/dashboard/doctor/schedule",
      icon: FiClock,
    },
    {
      label: "Health Posts",
      href: "/dashboard/doctor/posts",
      icon: FiFileText,
    },
    {
      label: "Settings",
      href: "/dashboard/doctor/settings",
      icon: FiSettings,
    },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: FiHome },
    {
      label: "Doctor Applications",
      href: "/dashboard/admin/applications",
      icon: FiUserCheck,
    },
    {
      label: "Health Posts",
      href: "/dashboard/admin/posts",
      icon: FiFileText,
    },
    {
      label: "Appointments",
      href: "/dashboard/admin/appointments",
      icon: FiCalendar,
    },
    {
      label: "Manage Users",
      href: "/dashboard/admin/users",
      icon: FiUsers,
    },
    {
      label: "Payments",
      href: "/dashboard/admin/payments",
      icon: FiCreditCard,
    },
    {
      label: "Settings",
      href: "/dashboard/admin/settings",
      icon: FiSettings,
    },
  ],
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

// Reusable sidebar body shared between desktop collapsible sidebar and mobile drawer
function SidebarContent({
  collapsed = false,
  roleLabel,
  navLinks,
  pathname,
  roleOverviewHref,
  user,
  isLoggingOut,
  onLogout,
  onItemClick,
  headerAction,
  showThemeRow = false,
}) {
  const isLinkActive = (href) => {
    if (href === roleOverviewHref) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Header: Brand logo + collapse/close button */}
      <div
        className={`flex h-16 items-center border-b border-border px-3.5 ${collapsed ? "justify-center gap-1" : "justify-between"
          }`}
      >
        <Link
          href="/"
          title="MediCare Home"
          onClick={onItemClick}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <FaStethoscope className="h-4 w-4" />
          </span>
          {!collapsed && (
            <span>
              Medi<span className="text-primary">Care</span>
            </span>
          )}
        </Link>

        {headerAction}
      </div>

      {/* Role navigation links */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {!collapsed && (
          <div className="mb-3 px-2">
            <span className="inline-flex items-center rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
              {roleLabel} Panel
            </span>
          </div>
        )}

        <ul className="space-y-1.5">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = isLinkActive(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onItemClick}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center rounded-xl py-2.5 text-sm font-medium transition-colors ${collapsed ? "justify-center px-2.5" : "gap-3 px-3.5"
                    } ${active
                      ? "bg-primary-soft text-primary font-semibold"
                      : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                    }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Footer: Optional theme toggle, user summary, Home & Logout */}
      <div className="space-y-2.5 border-t border-border p-3">
        {showThemeRow && (
          <div
            className={`flex items-center ${collapsed ? "justify-center" : "justify-between px-1"
              }`}
          >
            {!collapsed && (
              <span className="text-xs font-medium text-muted-foreground">
                Appearance
              </span>
            )}
            <ThemeToggle />
          </div>
        )}

        <div
          className={`flex items-center rounded-2xl border border-border bg-background p-2.5 ${collapsed ? "justify-center" : "gap-3"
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

          {!collapsed && (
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

        <div
          className={`flex gap-2 ${collapsed ? "flex-col items-center" : "items-center"
            }`}
        >
          <Link
            href="/"
            title="Back to Home"
            onClick={onItemClick}
            className={`inline-flex items-center justify-center rounded-xl border border-border bg-background py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary ${collapsed ? "h-9 w-9 px-0" : "flex-1 gap-1.5 px-3"
              }`}
          >
            <FiHome className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>Home</span>}
          </Link>

          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            title="Logout"
            className={`inline-flex items-center justify-center rounded-xl border border-border bg-background py-2 text-xs font-semibold text-foreground transition-colors hover:border-red-500/50 hover:text-red-500 disabled:opacity-60 cursor-pointer ${collapsed ? "h-9 w-9 px-0" : "flex-1 gap-1.5 px-3"
              }`}
          >
            <FiLogOut className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>{isLoggingOut ? "Wait..." : "Logout"}</span>}
          </button>
        </div>
      </div>
    </>
  );
}

// Responsive dashboard sidebar: persistent collapsible desktop rail + mobile drawer
export default function DashboardSidebar({ isMobileOpen, onCloseMobile }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isCollapsed = useSyncExternalStore(
    subscribeSidebarState,
    getSidebarCollapsedSnapshot,
    getSidebarServerSnapshot
  );

  const role = user?.role || "patient";
  const navLinks = ROLE_NAV_LINKS[role] || ROLE_NAV_LINKS.patient;
  const roleLabel = ROLE_LABELS[role] || "User";
  const roleOverviewHref = `/dashboard/${role}`;

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!isMobileOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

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
    onCloseMobile();
    await logout();
    setIsLoggingOut(false);
    router.replace("/login");
    router.refresh();
  };

  return (
    <>
      {/* Mobile & Tablet Slide-over Sidebar Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
          />
          <aside
            aria-label="Mobile dashboard sidebar"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-xl"
          >
            <SidebarContent
              roleLabel={roleLabel}
              navLinks={navLinks}
              pathname={pathname}
              roleOverviewHref={roleOverviewHref}
              user={user}
              isLoggingOut={isLoggingOut}
              onLogout={handleLogout}
              onItemClick={onCloseMobile}
              headerAction={
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close sidebar menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-muted text-foreground transition-colors hover:border-primary hover:text-primary cursor-pointer"
                >
                  <FiX className="h-5 w-5" />
                </button>
              }
            />
          </aside>
        </div>
      )}

      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Dashboard sidebar"
        className={`hidden shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen ${isCollapsed ? "w-20" : "w-64"
          }`}
      >
        <SidebarContent
          collapsed={isCollapsed}
          roleLabel={roleLabel}
          navLinks={navLinks}
          pathname={pathname}
          roleOverviewHref={roleOverviewHref}
          user={user}
          isLoggingOut={isLoggingOut}
          onLogout={handleLogout}
          showThemeRow
          headerAction={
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
          }
        />
      </aside>
    </>
  );
}
