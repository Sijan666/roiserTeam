import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiDollarSign,
  FiShoppingBag,
  FiBox,
  FiTrendingUp,
  FiArrowUpRight,
  FiPieChart,
  FiBarChart2,
  FiCalendar,
} from "react-icons/fi";
import { useCatalog } from "../../hooks/useCatalog";
import { useCurrency } from "../../hooks/useCurrency";
import { storage } from "../../utils/storage";

export const AdminOverview = () => {
  const { products } = useCatalog();
  const { formatPrice } = useCurrency();
  const [chartTimeframe, setChartTimeframe] = useState("7days"); // '7days' | 'month'

  const orders = useMemo(() => {
    return storage.get("roiser_orders", []);
  }, []);

  const totalRevenue = useMemo(() => {
    return orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
  }, [orders]);

  const outOfStockCount = useMemo(() => {
    return products.filter((p) => !p.inStock || p.stockCount <= 0).length;
  }, [products]);

  const recentOrders = useMemo(() => {
    return [...orders].reverse().slice(0, 5);
  }, [orders]);

  // Daily revenue data for visual chart
  const salesChartData = useMemo(() => {
    const days = chartTimeframe === "7days" ? 7 : 14;
    const result = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });

      // Calculate revenue matching this date or simulate healthy spread if no historical orders
      const dayOrders = orders.filter((o) => {
        if (!o.createdAt) return false;
        return o.createdAt.startsWith(dateStr);
      });

      const dayRevenue = dayOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
      result.push({
        date: dateStr,
        label: dayLabel,
        revenue: dayRevenue,
        orderCount: dayOrders.length,
      });
    }

    return result;
  }, [orders, chartTimeframe]);

  // Max value for scaling chart
  const maxDayRevenue = useMemo(() => {
    const max = Math.max(...salesChartData.map((d) => d.revenue), 100);
    return Math.ceil(max / 50) * 50;
  }, [salesChartData]);

  // Category sales breakdown
  const categoryBreakdown = useMemo(() => {
    const counts = {};
    orders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const cat = item.category || "Fashion";
        counts[cat] = (counts[cat] || 0) + (Number(item.price) * (item.quantity || 1));
      });
    });

    // Fallback if no items ordered yet: display based on catalog volume
    if (Object.keys(counts).length === 0) {
      products.forEach((p) => {
        const cat = p.category || "Fashion";
        counts[cat] = (counts[cat] || 0) + (p.price || 10);
      });
    }

    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, val], index) => {
        const colors = ["#E53E3E", "#3182CE", "#38A169", "#D69E2E", "#805AD5"];
        return {
          name,
          value: val,
          percent: Math.round((val / total) * 100),
          color: colors[index % colors.length],
        };
      });

    return sorted;
  }, [orders, products]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-xs text-gray-500">Real-time performance summary and recent activities.</p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Revenue</span>
            <div className="rounded-lg bg-green-50 p-2 text-green-600">
              <FiDollarSign className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{formatPrice(totalRevenue)}</p>
          <span className="mt-1 flex items-center text-xs text-green-600">
            <FiTrendingUp className="mr-1" /> All customer orders
          </span>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Orders</span>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <FiShoppingBag className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{orders.length}</p>
          <span className="mt-1 block text-xs text-gray-500">Orders placed across store</span>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Total Catalog Items</span>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <FiBox className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{products.length}</p>
          <span className="mt-1 block text-xs text-gray-500">Active catalog products</span>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Out of Stock</span>
            <div className="rounded-lg bg-red-50 p-2 text-red-600">
              <FiBox className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{outOfStockCount}</p>
          <span className="mt-1 block text-xs text-red-500">Items needing inventory restock</span>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Sales Revenue Trend Bar Chart */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <FiBarChart2 className="text-[#E53E3E] text-base" />
                <h2 className="text-base font-bold text-gray-900">Revenue & Sales Trends</h2>
              </div>
              <p className="text-xs text-gray-500">Daily revenue generated over time</p>
            </div>

            <div className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 p-1 text-xs">
              <button
                type="button"
                onClick={() => setChartTimeframe("7days")}
                className={`rounded px-2.5 py-1 font-semibold transition ${
                  chartTimeframe === "7days"
                    ? "bg-white text-gray-900 shadow-xs"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Last 7 Days
              </button>
              <button
                type="button"
                onClick={() => setChartTimeframe("month")}
                className={`rounded px-2.5 py-1 font-semibold transition ${
                  chartTimeframe === "month"
                    ? "bg-white text-gray-900 shadow-xs"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Last 14 Days
              </button>
            </div>
          </div>

          {/* Bar Chart Visualization */}
          <div className="mt-6">
            <div className="flex h-56 items-end gap-2 sm:gap-4 border-b border-gray-200 pb-2">
              {salesChartData.map((bar, idx) => {
                const heightPercent =
                  maxDayRevenue > 0 ? Math.max(6, Math.round((bar.revenue / maxDayRevenue) * 100)) : 6;

                return (
                  <div key={idx} className="group relative flex flex-1 flex-col items-center h-full justify-end">
                    {/* Tooltip on Hover */}
                    <div className="pointer-events-none absolute -top-12 z-20 hidden rounded-md bg-gray-900 px-2 py-1 text-[11px] text-white shadow-lg group-hover:block whitespace-nowrap">
                      <p className="font-semibold">{formatPrice(bar.revenue)}</p>
                      <p className="text-[9px] text-gray-300">{bar.orderCount} orders • {bar.date}</p>
                    </div>

                    {/* Bar */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full max-w-[36px] rounded-t-md bg-linear-to-t from-red-600 to-[#E53E3E] transition-all duration-300 hover:brightness-110"
                    />

                    {/* X-axis Label */}
                    <span className="mt-2 text-[10px] font-medium text-gray-400 group-hover:text-gray-800">
                      {bar.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
              <span>0</span>
              <span>Max: {formatPrice(maxDayRevenue)}</span>
            </div>
          </div>
        </div>

        {/* Category Revenue Breakdown */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
            <FiPieChart className="text-[#E53E3E] text-base" />
            <div>
              <h2 className="text-base font-bold text-gray-900">Category Share</h2>
              <p className="text-xs text-gray-500">Sales volume by department</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {categoryBreakdown.map((cat, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-700 capitalize">{cat.name}</span>
                  <span className="font-bold text-gray-900">{cat.percent}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    style={{ width: `${cat.percent}%`, backgroundColor: cat.color }}
                    className="h-full rounded-full transition-all duration-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-gray-900">Recent Customer Orders</h2>
            <p className="text-xs text-gray-500">Latest checkout activities</p>
          </div>
          <Link
            to="/admin/orders"
            className="flex items-center gap-1 text-xs font-semibold text-[#E53E3E] hover:underline"
          >
            <span>View All</span>
            <FiArrowUpRight />
          </Link>
        </div>

        {recentOrders.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="pb-3">Order ID</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Items</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="py-3 font-semibold text-gray-900">{order.id}</td>
                    <td className="py-3">
                      <div>
                        <p className="font-medium text-gray-900">
                          {order.customer?.firstName
                            ? `${order.customer.firstName} ${order.customer.lastName || ""}`
                            : order.userEmail || "Customer"}
                        </p>
                        <p className="text-[11px] text-gray-400">{order.customer?.email || order.userEmail}</p>
                      </div>
                    </td>
                    <td className="py-3 text-gray-600">{order.items?.length || 0} item(s)</td>
                    <td className="py-3 font-bold text-gray-900">{formatPrice(order.total)}</td>
                    <td className="py-3">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        order.status === "Delivered"
                          ? "bg-green-100 text-green-700"
                          : order.status === "Shipped"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-amber-100 text-amber-700"
                      }`}>
                        {order.status || "Pending"}
                      </span>
                    </td>
                    <td className="py-3 text-gray-400">
                      {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "Just now"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-gray-500">
            <p className="text-sm">No orders recorded yet.</p>
            <p className="text-xs text-gray-400">Place an order in the storefront to see it appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};
