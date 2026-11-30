import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  FiTrendingUp,
  FiBarChart2,
  FiActivity,
  FiShoppingBag,
  FiZap,
} from "react-icons/fi";
import { useCurrency } from "../../hooks/useCurrency";

const CustomTooltip = ({ active, payload, label, formatPrice }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const aov = data.orderCount > 0 ? data.revenue / data.orderCount : 0;

    return (
      <div className="rounded-xl border border-gray-700/60 bg-gray-900/95 p-3.5 text-xs text-white shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between gap-4 border-b border-gray-800 pb-2">
          <span className="font-semibold text-gray-200">{data.date || label}</span>
          <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold text-red-400">
            {data.label}
          </span>
        </div>

        <div className="mt-2 space-y-1.5">
          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-400">Revenue:</span>
            <span className="font-mono text-sm font-bold text-emerald-400">
              {formatPrice(data.revenue)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-gray-400">Orders Placed:</span>
            <span className="font-bold text-gray-200">
              {data.orderCount} order{data.orderCount !== 1 ? "s" : ""}
            </span>
          </div>

          {data.orderCount > 0 && (
            <div className="flex items-center justify-between gap-4 pt-1 border-t border-gray-800/80 text-[11px]">
              <span className="text-gray-400">Avg Order Value:</span>
              <span className="font-semibold text-blue-300">{formatPrice(aov)}</span>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

export const SalesAnalyticsChart = ({
  salesChartData,
  timeframe,
  setTimeframe,
}) => {
  const [chartType, setChartType] = useState("area"); // "area" | "bar"
  const { formatPrice } = useCurrency();

  // Compute period KPIs
  const periodStats = useMemo(() => {
    let totalRev = 0;
    let totalOrders = 0;
    let peakDay = { label: "N/A", revenue: 0 };

    salesChartData.forEach((d) => {
      totalRev += d.revenue;
      totalOrders += d.orderCount;
      if (d.revenue > peakDay.revenue) {
        peakDay = { label: d.label, revenue: d.revenue };
      }
    });

    const daysCount = salesChartData.length || 1;
    const dailyAvg = totalRev / daysCount;

    return {
      totalRev,
      totalOrders,
      dailyAvg,
      peakDay,
    };
  }, [salesChartData]);

  // Max value for clean YAxis ceiling
  const yAxisMax = useMemo(() => {
    const maxVal = Math.max(...salesChartData.map((d) => d.revenue), 100);
    return Math.ceil((maxVal * 1.15) / 50) * 50;
  }, [salesChartData]);

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
      {/* Chart Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#E53E3E]">
              <FiTrendingUp className="text-base" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Revenue &amp; Sales Velocity
              </h2>
              <p className="text-xs text-gray-400">
                Performance trends and daily order volumes
              </p>
            </div>
          </div>
        </div>

        {/* Controls: Chart Type + Timeframe */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Chart Type Toggle */}
          <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50/80 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setChartType("area")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-semibold transition ${
                chartType === "area"
                  ? "bg-white text-gray-900 shadow-2xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
              title="Smooth Curved Area Chart"
            >
              <FiActivity className="text-xs" />
              <span>Area</span>
            </button>
            <button
              type="button"
              onClick={() => setChartType("bar")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-semibold transition ${
                chartType === "bar"
                  ? "bg-white text-gray-900 shadow-2xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
              title="Column Bar Chart"
            >
              <FiBarChart2 className="text-xs" />
              <span>Bars</span>
            </button>
          </div>

          {/* Timeframe Switcher */}
          <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50/80 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setTimeframe("7days")}
              className={`rounded-md px-2.5 py-1 font-semibold transition ${
                timeframe === "7days"
                  ? "bg-[#E53E3E] text-white shadow-2xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              7 Days
            </button>
            <button
              type="button"
              onClick={() => setTimeframe("14days")}
              className={`rounded-md px-2.5 py-1 font-semibold transition ${
                timeframe === "14days"
                  ? "bg-[#E53E3E] text-white shadow-2xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              14 Days
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metric Summary Badges */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Period Total
          </span>
          <p className="mt-0.5 text-base font-bold text-gray-900 font-mono">
            {formatPrice(periodStats.totalRev)}
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Daily Average
          </span>
          <p className="mt-0.5 text-base font-bold text-gray-700 font-mono">
            {formatPrice(periodStats.dailyAvg)}
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
            <FiZap className="text-amber-500 text-[11px]" /> Peak Day
          </span>
          <p className="mt-0.5 text-base font-bold text-amber-700 font-mono">
            {periodStats.peakDay.revenue > 0
              ? `${periodStats.peakDay.label} (${formatPrice(periodStats.peakDay.revenue)})`
              : "No Orders"}
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
            <FiShoppingBag className="text-blue-500 text-[11px]" /> Total Orders
          </span>
          <p className="mt-0.5 text-base font-bold text-blue-700 font-mono">
            {periodStats.totalOrders} Units
          </p>
        </div>
      </div>

      {/* Main Chart Canvas */}
      <div className="mt-6 h-64 sm:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "area" ? (
            <AreaChart
              data={salesChartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E53E3E" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#E53E3E" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#F1F5F9"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#E2E8F0" }}
              />

              <YAxis
                domain={[0, yAxisMax]}
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${val}`}
              />

              <Tooltip content={<CustomTooltip formatPrice={formatPrice} />} />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#E53E3E"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#revenueGrad)"
                activeDot={{
                  r: 6,
                  fill: "#E53E3E",
                  stroke: "#FFFFFF",
                  strokeWidth: 3,
                }}
              />
            </AreaChart>
          ) : (
            <BarChart
              data={salesChartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E53E3E" stopOpacity={1} />
                  <stop offset="100%" stopColor="#C53030" stopOpacity={0.8} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#F1F5F9"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#E2E8F0" }}
              />

              <YAxis
                domain={[0, yAxisMax]}
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${val}`}
              />

              <Tooltip content={<CustomTooltip formatPrice={formatPrice} />} />

              <Bar
                dataKey="revenue"
                fill="url(#barGrad)"
                radius={[6, 6, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Chart Subtext / Legend */}
      <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-[11px] text-gray-400">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#E53E3E]" />
          <span>Completed &amp; Active Sales Revenue</span>
        </div>
        <span>Hover cursor over points to view order details</span>
      </div>
    </div>
  );
};
