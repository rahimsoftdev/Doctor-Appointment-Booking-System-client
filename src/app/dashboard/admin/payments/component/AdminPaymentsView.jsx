"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FiAlertCircle,
  FiCreditCard,
  FiRefreshCw,
  FiSearch,
  FiX,
} from "react-icons/fi";
import { fetchAllPayments } from "@/service/paymentService";

const STATUS_TABS = [
  { label: "All", value: "" },
  { label: "Paid", value: "Paid" },
  { label: "Pending", value: "Pending" },
  { label: "Failed", value: "Failed" },
];

const VALID_STATUS_VALUES = new Set(["", "Paid", "Pending", "Failed"]);

const STATUS_BADGE_CLASSES = {
  Paid: "border-secondary/25 bg-secondary-soft text-secondary",
  Pending:
    "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Failed: "border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400",
};

// Admin view-only Payments List with total revenue summary, search, status filter & URL sync
export default function AdminPaymentsView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") || "";
  const rawStatus = searchParams.get("status") || "";
  const statusFilter = VALID_STATUS_VALUES.has(rawStatus) ? rawStatus : "";
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);

  const [payments, setPayments] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  // Debounce search input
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

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchAllPayments({
        search: debouncedSearch,
        status: statusFilter,
        page,
        limit: 10,
      });
      setPayments(data?.payments || []);
      setTotalRevenue(data?.totalRevenue || 0);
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
          "Failed to load payments. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, page]);

  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchAllPayments({
          search: debouncedSearch,
          status: statusFilter,
          page,
          limit: 10,
        });
        if (!active) return;
        setPayments(data?.payments || []);
        setTotalRevenue(data?.totalRevenue || 0);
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
            "Failed to load payments. Please try again."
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
  }, [debouncedSearch, statusFilter, page]);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Header & Summary */}
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
              Payments &amp; Revenue
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              View all verified Stripe transactions across MediCare.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-border bg-background px-4 py-2 text-xs">
              <span className="text-muted-foreground">Total Revenue: </span>
              <span className="text-sm font-extrabold text-secondary">
                ৳{totalRevenue}
              </span>
            </div>

            <button
              type="button"
              onClick={loadPayments}
              disabled={loading}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer"
            >
              <FiRefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Search & Status Tabs */}
        <div className="flex flex-col justify-between gap-3 border-t border-border pt-4 lg:flex-row lg:items-center">
          <div className="relative flex-1 lg:max-w-md">
            <FiSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search patient, doctor, or transaction ID..."
              aria-label="Search payments"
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab.value;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    onClick={() =>
                      updateQueryParams({ status: tab.value, page: 1 })
                    }
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <p className="text-xs font-medium text-muted-foreground">
              Total:{" "}
              <span className="font-bold text-foreground">
                {pagination.total}
              </span>
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-500 sm:text-sm">
          <div className="flex items-center gap-2">
            <FiAlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadPayments}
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

      {!loading && !error && payments.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-10 text-center shadow-xs sm:p-12">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <FiCreditCard className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-base font-bold text-foreground sm:text-lg">
            No {statusFilter ? statusFilter.toLowerCase() : ""} payments found
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Verified Stripe payments will appear here once patients book slots.
          </p>
        </div>
      )}

      {/* Mobile / Tablet Cards (< xl) */}
      {!loading && payments.length > 0 && (
        <div className="grid grid-cols-1 gap-4 xl:hidden">
          {payments.map((item) => {
            const payId = item.id || item._id;
            const verifiedDate = item.verifiedAt
              ? new Date(item.verifiedAt).toLocaleString()
              : "—";

            return (
              <article
                key={payId}
                className="rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-foreground sm:text-base">
                      {item.patientName}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {item.patientEmail}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      STATUS_BADGE_CLASSES[item.status] ||
                      "border-border bg-surface-muted text-foreground"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-border bg-background p-3 text-xs">
                  <div>
                    <p className="text-muted-foreground">Doctor</p>
                    <p className="mt-0.5 font-semibold text-foreground">
                      {item.doctorName}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Amount</p>
                    <p className="mt-0.5 font-bold text-secondary">
                      ৳{item.amount} ({String(item.gateway || "stripe").toUpperCase()})
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-1 text-[11px] text-muted-foreground">
                  <p className="truncate font-mono">
                    Txn: {item.transactionId}
                  </p>
                  <p>Verified: {verifiedDate}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Large Desktop Table (xl+) */}
      {!loading && payments.length > 0 && (
        <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-xs xl:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/60 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Doctor</th>
                  <th className="px-5 py-3.5">Amount &amp; Gateway</th>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Verified At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((item) => {
                  const payId = item.id || item._id;
                  const verifiedDate = item.verifiedAt
                    ? new Date(item.verifiedAt).toLocaleString()
                    : "—";

                  return (
                    <tr
                      key={payId}
                      className="transition-colors hover:bg-surface-muted/30"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-foreground">
                          {item.patientName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.patientEmail}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-medium text-foreground">
                        {item.doctorName}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-secondary">
                          ৳{item.amount}
                        </p>
                        <p className="text-[11px] uppercase text-muted-foreground">
                          {item.gateway}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-mono text-xs text-muted-foreground">
                        <span className="block max-w-[190px] truncate">
                          {item.transactionId}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            STATUS_BADGE_CLASSES[item.status] ||
                            "border-border bg-surface-muted text-foreground"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-xs text-muted-foreground">
                        {verifiedDate}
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
  );
}
