"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiSlash,
  FiTrash2,
  FiUnlock,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import {
  deleteUserAccount,
  fetchAllUsers,
  updateUserBlockStatus,
  updateUserRole,
} from "@/service/userService";

const ROLE_OPTIONS = ["patient", "doctor", "admin"];

const ROLE_BADGE_CLASSES = {
  admin: "border-primary/30 bg-primary-soft text-primary",
  doctor: "border-secondary/30 bg-secondary-soft text-secondary",
  patient: "border-border bg-surface-muted text-foreground",
};

function UserAvatar({ name, image }) {
  const [hasError, setHasError] = useState(false);
  const initial = name?.trim()?.charAt(0)?.toUpperCase() || "U";

  if (image && !hasError) {
    return (
      <Image
        src={image}
        alt={name || "User"}
        width={40}
        height={40}
        unoptimized
        onError={() => setHasError(true)}
        className="h-10 w-10 shrink-0 rounded-full border border-border object-cover"
      />
    );
  }

  return (
    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary-soft text-sm font-bold text-primary">
      {initial}
    </span>
  );
}

// Admin User Management workspace with search, role/status filters, URL query sync, and confirm modals
export default function AdminUsersManager() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user: currentAdmin } = useAuth();

  const urlSearch = searchParams.get("search") || "";
  const rawRole = searchParams.get("role") || "";
  const roleFilter = ROLE_OPTIONS.includes(rawRole) ? rawRole : "";
  const rawStatus = searchParams.get("status") || "";
  const statusFilter = ["active", "blocked"].includes(rawStatus)
    ? rawStatus
    : "";
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Confirmation modal: { type: "role" | "block" | "delete", targetUser, nextValue } | null
  const [confirmModal, setConfirmModal] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateQueryParams = useCallback(
    (updates) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (!value || (key === "page" && value <= 1)) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Debounce search input before hitting backend and URL
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      setDebouncedSearch(trimmed);
      if (trimmed !== urlSearch) {
        updateQueryParams({ search: trimmed, page: 1 });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, updateQueryParams]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchAllUsers({
        search: debouncedSearch,
        role: roleFilter,
        status: statusFilter,
        page,
        limit: 10,
      });
      setUsers(data?.users || []);
      setPagination(
        data?.pagination || {
          total: 0,
          page,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Failed to load users. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, roleFilter, statusFilter, page]);

  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchAllUsers({
          search: debouncedSearch,
          role: roleFilter,
          status: statusFilter,
          page,
          limit: 10,
        });
        if (!active) return;
        setUsers(data?.users || []);
        setPagination(
          data?.pagination || {
            total: 0,
            page,
            totalPages: 1,
          }
        );
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Failed to load users. Please try again."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInitial();

    return () => {
      active = false;
    };
  }, [debouncedSearch, roleFilter, statusFilter, page]);

  // Lock body scroll & support Escape key while modal is open
  useEffect(() => {
    if (!confirmModal) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isSubmitting) {
        setConfirmModal(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [confirmModal, isSubmitting]);

  const handleConfirmAction = async () => {
    if (!confirmModal?.targetUser) return;

    const targetId = confirmModal.targetUser.id || confirmModal.targetUser._id;
    setIsSubmitting(true);
    setError("");
    setFeedback("");

    try {
      let data;
      if (confirmModal.type === "role") {
        data = await updateUserRole(targetId, confirmModal.nextValue);
      } else if (confirmModal.type === "block") {
        data = await updateUserBlockStatus(targetId, confirmModal.nextValue);
      } else if (confirmModal.type === "delete") {
        data = await deleteUserAccount(targetId);
      }

      setConfirmModal(null);
      setFeedback(data?.message || "User updated successfully.");
      await loadUsers();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not update user. Please try again."
      );
      setConfirmModal(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Header & Search/Filter Toolbar */}
        <div className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
                Manage Users
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                View all registered accounts, change roles, or block/unblock access.
              </p>
            </div>

            <button
              type="button"
              onClick={loadUsers}
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer sm:w-auto"
            >
              <FiRefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <FiSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name or email..."
                aria-label="Search users"
                className="w-full rounded-xl border border-border bg-background py-2 pr-9 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setDebouncedSearch("");
                    updateQueryParams({ search: "", page: 1 });
                  }}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <FiX className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="sm:col-span-3">
              <select
                value={roleFilter}
                onChange={(e) =>
                  updateQueryParams({ role: e.target.value, page: 1 })
                }
                aria-label="Filter by role"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none cursor-pointer"
              >
                <option value="">All Roles</option>
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) =>
                  updateQueryParams({ status: e.target.value, page: 1 })
                }
                aria-label="Filter by status"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none cursor-pointer"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>
          </div>

          <p className="text-xs font-medium text-muted-foreground">
            Total users:{" "}
            <span className="font-bold text-foreground">
              {pagination.total}
            </span>
          </p>
        </div>

        {/* Feedback & Error Alerts */}
        {feedback && (
          <div className="flex items-center gap-2.5 rounded-xl border border-secondary/30 bg-secondary-soft px-4 py-3 text-xs font-medium text-secondary sm:text-sm">
            <FiCheckCircle className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-500 sm:text-sm">
            <div className="flex items-center gap-2">
              <FiAlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={loadUsers}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {loading && (
          <div className="space-y-3 rounded-2xl border border-border bg-surface p-4 shadow-xs">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse rounded-xl bg-surface-muted"
              />
            ))}
          </div>
        )}

        {!loading && !error && users.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-10 text-center shadow-xs sm:p-12">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <FiUsers className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-base font-bold text-foreground sm:text-lg">
              No users found
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}

        {/* Mobile & Tablet Cards (< xl) */}
        {!loading && users.length > 0 && (
          <div className="grid grid-cols-1 gap-4 xl:hidden">
            {users.map((item) => {
              const uid = item.id || item._id;
              const isSelf =
                item.email?.toLowerCase() ===
                currentAdmin?.email?.toLowerCase();

              return (
                <article
                  key={uid}
                  className="rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar name={item.name} image={item.image} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="truncate text-sm font-bold text-foreground sm:text-base">
                            {item.name}
                          </h2>
                          {isSelf && (
                            <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary">
                              You
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          ROLE_BADGE_CLASSES[item.role] ||
                          ROLE_BADGE_CLASSES.patient
                        }`}
                      >
                        {item.role}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.isBlocked
                            ? "bg-red-500/15 text-red-500"
                            : "bg-secondary-soft text-secondary"
                        }`}
                      >
                        {item.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </div>
                  </div>

                  {!isSelf && (
                    <div className="mt-4 flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
                      <select
                        value={item.role}
                        aria-label={`Change role for ${item.name}`}
                        onChange={(e) => {
                          const nextRole = e.target.value;
                          if (nextRole !== item.role) {
                            setConfirmModal({
                              type: "role",
                              targetUser: item,
                              nextValue: nextRole,
                            });
                          }
                        }}
                        className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground capitalize focus:border-primary focus:outline-none cursor-pointer"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            Role: {r}
                          </option>
                        ))}
                      </select>

                      <div className="grid grid-cols-2 gap-2 sm:flex">
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmModal({
                              type: "block",
                              targetUser: item,
                              nextValue: !item.isBlocked,
                            })
                          }
                          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                            item.isBlocked
                              ? "border-secondary/40 bg-secondary-soft text-secondary"
                              : "border-border bg-background text-foreground hover:border-amber-500/50 hover:text-amber-600"
                          }`}
                        >
                          {item.isBlocked ? (
                            <>
                              <FiUnlock className="h-3.5 w-3.5" />
                              <span>Unblock</span>
                            </>
                          ) : (
                            <>
                              <FiSlash className="h-3.5 w-3.5" />
                              <span>Block</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setConfirmModal({
                              type: "delete",
                              targetUser: item,
                            })
                          }
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-red-500 hover:border-red-500/50 cursor-pointer"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Large Desktop Table (xl+) */}
        {!loading && users.length > 0 && (
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-xs xl:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-muted/60 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Current Role</th>
                    <th className="px-5 py-3.5">Account Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((item) => {
                    const uid = item.id || item._id;
                    const isSelf =
                      item.email?.toLowerCase() ===
                      currentAdmin?.email?.toLowerCase();

                    return (
                      <tr
                        key={uid}
                        className="transition-colors hover:bg-surface-muted/30"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <UserAvatar name={item.name} image={item.image} />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="truncate font-semibold text-foreground">
                                  {item.name}
                                </p>
                                {isSelf && (
                                  <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary">
                                    You
                                  </span>
                                )}
                              </div>
                              <p className="truncate text-xs text-muted-foreground">
                                {item.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                              ROLE_BADGE_CLASSES[item.role] ||
                              ROLE_BADGE_CLASSES.patient
                            }`}
                          >
                            <FiShield className="h-3 w-3" />
                            {item.role}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              item.isBlocked
                                ? "bg-red-500/15 text-red-500"
                                : "bg-secondary-soft text-secondary"
                            }`}
                          >
                            {item.isBlocked ? "Blocked" : "Active"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          {isSelf ? (
                            <span className="text-xs text-muted-foreground">
                              Current Admin
                            </span>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-2">
                              <select
                                value={item.role}
                                aria-label={`Change role for ${item.name}`}
                                onChange={(e) => {
                                  const nextRole = e.target.value;
                                  if (nextRole !== item.role) {
                                    setConfirmModal({
                                      type: "role",
                                      targetUser: item,
                                      nextValue: nextRole,
                                    });
                                  }
                                }}
                                className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-foreground capitalize focus:border-primary focus:outline-none cursor-pointer"
                              >
                                {ROLE_OPTIONS.map((r) => (
                                  <option key={r} value={r}>
                                    {r}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmModal({
                                    type: "block",
                                    targetUser: item,
                                    nextValue: !item.isBlocked,
                                  })
                                }
                                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                  item.isBlocked
                                    ? "border-secondary/40 bg-secondary-soft text-secondary"
                                    : "border-border bg-background text-foreground hover:border-amber-500/50 hover:text-amber-600"
                                }`}
                              >
                                {item.isBlocked ? (
                                  <>
                                    <FiUnlock className="h-3.5 w-3.5" />
                                    <span>Unblock</span>
                                  </>
                                ) : (
                                  <>
                                    <FiSlash className="h-3.5 w-3.5" />
                                    <span>Block</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmModal({
                                    type: "delete",
                                    targetUser: item,
                                  })
                                }
                                aria-label={`Delete ${item.name}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-red-500 transition-colors hover:border-red-500/50 cursor-pointer"
                              >
                                <FiTrash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3 text-xs font-semibold">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => updateQueryParams({ page: page - 1 })}
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-foreground disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <span className="text-muted-foreground">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => updateQueryParams({ page: page + 1 })}
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-foreground disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmModal && (
        <div
          onClick={() => !isSubmitting && setConfirmModal(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-action-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="modal-sheet-enter w-full max-w-md rounded-t-3xl border border-border bg-surface p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <UserAvatar
                  name={confirmModal.targetUser.name}
                  image={confirmModal.targetUser.image}
                />
                <div className="min-w-0">
                  <h2
                    id="user-action-modal-title"
                    className="text-base font-bold text-foreground sm:text-lg"
                  >
                    {confirmModal.type === "role"
                      ? "Change User Role?"
                      : confirmModal.type === "block"
                        ? confirmModal.nextValue
                          ? "Block User Account?"
                          : "Unblock User Account?"
                        : "Delete User Account?"}
                  </h2>
                  <p className="truncate text-xs text-muted-foreground">
                    {confirmModal.targetUser.name} •{" "}
                    {confirmModal.targetUser.email}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => !isSubmitting && setConfirmModal(null)}
                disabled={isSubmitting}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground cursor-pointer"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-border bg-background p-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {confirmModal.type === "role" && (
                <>
                  Change role from{" "}
                  <span className="font-semibold capitalize text-foreground">
                    {confirmModal.targetUser.role}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold capitalize text-primary">
                    {confirmModal.nextValue}
                  </span>
                  ?
                </>
              )}
              {confirmModal.type === "block" &&
                (confirmModal.nextValue
                  ? "Blocking this account will immediately prevent the user from accessing private APIs and dashboards."
                  : "Unblocking will restore this user's access to the platform.")}
              {confirmModal.type === "delete" &&
                "This action will permanently remove the user account and any linked doctor profile."}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setConfirmModal(null)}
                className="rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground hover:border-primary disabled:opacity-50 cursor-pointer sm:text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmAction}
                className={`rounded-xl px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer sm:text-sm ${
                  confirmModal.type === "delete" ||
                  (confirmModal.type === "block" && confirmModal.nextValue)
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-primary hover:bg-primary-hover"
                }`}
              >
                {isSubmitting ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
