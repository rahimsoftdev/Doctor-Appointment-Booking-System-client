"use client";

import { useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const emptySubscribe = () => () => {};
const getHydratedSnapshot = () => true;
const getServerSnapshot = () => false;

const STATUS_COLORS = {
  Pending: "#f59e0b",
  Paid: "#2563eb",
  Approved: "#0d9488",
  Completed: "#10b981",
  Cancelled: "#ef4444",
};

function formatCurrency(value) {
  return `৳${Number(value || 0).toLocaleString()}`;
}

function CustomChartTooltip({ active, payload, label, currencyLabel }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs shadow-lg">
      <p className="font-bold text-foreground">{label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => {
          const isMoney = entry.dataKey !== "appointments" && entry.dataKey !== "doctors";
          return (
            <p
              key={entry.dataKey}
              className="flex items-center justify-between gap-4 font-medium text-muted-foreground"
            >
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span>
                  {entry.dataKey === "appointments"
                    ? "Appointments"
                    : entry.dataKey === "doctors"
                      ? "Doctors"
                      : currencyLabel}
                </span>
              </span>
              <strong className="text-foreground">
                {isMoney ? formatCurrency(entry.value) : entry.value}
              </strong>
            </p>
          );
        })}
      </div>
    </div>
  );
}

// Monthly appointments + financial amount dual-area chart
export function MonthlyTrendChart({
  title,
  subtitle,
  data = [],
  amountKey = "revenue",
  amountLabel = "Revenue",
}) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getHydratedSnapshot,
    getServerSnapshot
  );

  return (
    <div className="rounded-3xl border border-border bg-surface p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-foreground sm:text-lg">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-foreground">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            <span>{amountLabel} (৳)</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-foreground">
            <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
            <span>Appointments</span>
          </span>
        </div>
      </div>

      <div className="mt-5 h-72 w-full min-w-0">
        {isHydrated ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="amountGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="aptGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d9488" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#94a3b8"
                strokeOpacity={0.2}
                vertical={false}
              />
              <XAxis
                dataKey="month"
                tick={{ fill: "#64748b", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fill: "#64748b", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={52}
                tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : String(v))}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                allowDecimals={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip
                content={<CustomChartTooltip currencyLabel={amountLabel} />}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey={amountKey}
                stroke="#2563eb"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#amountGrad)"
              />
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="appointments"
                stroke="#0d9488"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#aptGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full animate-pulse rounded-2xl bg-surface-muted" />
        )}
      </div>
    </div>
  );
}

// Appointment status breakdown Donut chart with legend pills
export function AppointmentStatusDonutChart({
  title = "Appointment Status Breakdown",
  subtitle = "Distribution across all stages",
  data = [],
}) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getHydratedSnapshot,
    getServerSnapshot
  );

  const totalCount = data.reduce((sum, item) => sum + (item.count || 0), 0);
  const nonZeroData = data.filter((item) => item.count > 0);

  return (
    <div className="flex flex-col rounded-3xl border border-border bg-surface p-5 shadow-xs sm:p-6">
      <div>
        <h2 className="text-base font-bold text-foreground sm:text-lg">
          {title}
        </h2>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>

      {totalCount === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <div className="flex h-36 w-36 items-center justify-center rounded-full border-8 border-dashed border-border text-sm font-semibold text-muted-foreground">
            0 Bookings
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Status breakdown will appear once appointments are booked.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-3 h-56 w-full min-w-0">
            {isHydrated ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroData}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {nonZeroData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] || "#64748b"}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => [`${val} bookings`, name]}
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full animate-pulse rounded-2xl bg-surface-muted" />
            )}
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 pt-2">
            {data.map((item) => (
              <div
                key={item.status}
                className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2 text-xs"
              >
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        STATUS_COLORS[item.status] || "#64748b",
                    }}
                  />
                  <span>{item.status}</span>
                </span>
                <strong className="font-bold text-foreground">
                  {item.count}
                </strong>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// Admin specialty doctor distribution BarChart
export function SpecialtyDoctorsBarChart({ data = [] }) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getHydratedSnapshot,
    getServerSnapshot
  );

  return (
    <div className="rounded-3xl border border-border bg-surface p-5 shadow-xs sm:p-6">
      <div>
        <h2 className="text-base font-bold text-foreground sm:text-lg">
          Specialists by Department
        </h2>
        <p className="text-xs text-muted-foreground">
          Active doctor distribution across top medical specialties
        </p>
      </div>

      <div className="mt-4 h-64 w-full min-w-0">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No doctor specialization data yet.
          </div>
        ) : isHydrated ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#94a3b8"
                strokeOpacity={0.2}
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{ fill: "#64748b", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<CustomChartTooltip currencyLabel="Doctors" />}
              />
              <Bar
                dataKey="doctors"
                fill="#0d9488"
                radius={[8, 8, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full animate-pulse rounded-2xl bg-surface-muted" />
        )}
      </div>
    </div>
  );
}
