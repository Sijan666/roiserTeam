import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiDollarSign,
  FiShoppingBag,
  FiBox,
  FiTrendingUp,
  FiArrowUpRight,
} from "react-icons/fi";
import { useCatalog } from "../../hooks/useCatalog";
import { useCurrency } from "../../hooks/useCurrency";
import { storage } from "../../utils/storage";
import { SalesAnalyticsChart } from "../../components/admin/SalesAnalyticsChart";
import { CategoryDonutChart } from "../../components/admin/CategoryDonutChart";
import { getProductStock } from "../../utils/productHelpers";
import {
  getOrderId,
  getOrderTotal,
  getOrderStatus,
  getOrderCustomerName,
  getOrderCustomerEmail,
  getOrderStatusBadgeClass,
} from "../../utils/orderHelpers";

const toLocalDateKey = (dateInput) => {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const AdminOverview = () => {
  const { products } = useCatalog();
  const { formatPrice } = useCurrency();
  const [chartTimeframe, setChartTimeframe] = useState("7days"); // '7days' | 'month'

  const orders = useMemo(() => {
    const saved = storage.get("roiser_orders", []);
    return Array.isArray(saved) ? saved : [];
  }, []);

  const safeProducts = useMemo(() => {
    return Array.isArray(products) ? products : [];
  }, [products]);

  const { totalRevenue, deliveredRevenue, deliveredCount, activeOrderCount } = useMemo(() => {
    return orders.reduce(
      (acc, order) => {
        const status = getOrderStatus(order);
        const amount = getOrderTotal(order);
        if (status !== "Cancelled") {
          acc.totalRevenue += amount;
          acc.activeOrderCount += 1;
        }
        if (status === "Delivered") {
          acc.deliveredRevenue += amount;
          acc.deliveredCount += 1;
        }
        return acc;
      },
      { totalRevenue: 0, deliveredRevenue: 0, deliveredCount: 0, activeOrderCount: 0 }
    );
  }, [orders]);

  const { outOfStockCount, lowStockCount, warningStockCount } = useMemo(() => {
    let out = 0;
    let low = 0;
    safeProducts.forEach((p) => {
      const stock = getProductStock(p);
      if (stock === 0) out++;
      else if (stock <= 5) low++;
    });
    return {
      outOfStockCount: out,
      lowStockCount: low,
      warningStockCount: out + low,
    };
  }, [safeProducts]);

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0))
      .slice(0, 5);
  }, [orders]);

  // Daily revenue data for visual chart (using local calendar dates)
  const salesChartData = useMemo(() => {
    const days = chartTimeframe === "7days" ? 7 : 14;
    const result = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStr = toLocalDateKey(d);
      const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });

      const dayOrders = orders.filter((o) => {
        if (!o?.createdAt || getOrderStatus(o) === "Cancelled") return false;
        return toLocalDateKey(o.createdAt) === dateStr;
      });

      const dayRevenue = dayOrders.reduce((sum, o) => sum + getOrderTotal(o), 0);
      result.push({
        date: dateStr,
        label: dayLabel,
        revenue: dayRevenue,
        orderCount: dayOrders.length,
      });
    }

    return result;
  }, [orders, chartTimeframe]);

  // Category sales breakdown
  const categoryBreakdown = useMemo(() => {
    const counts = {};
    orders.forEach((order) => {
      if (getOrderStatus(order) === "Cancelled") return;
      (order.items || []).forEach((item) => {
        const matchedProduct = safeProducts.find((p) => p.id === item.id);
        const cat = item.category || matchedProduct?.category || "Fashion";
        counts[cat] = (counts[cat] || 0) + Number(item.price || 0) * (item.quantity || 1);
      });
    });

    // Fallback if no items ordered yet: display based on catalog volume
    if (Object.keys(counts).length === 0) {
      safeProducts.forEach((p) => {
        const cat = p?.category || "Fashion";
        counts[cat] = (counts[cat] || 0) + (Number(p?.price) || 10);
      });
    }

    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    const colors = ["#E53E3E", "#3182CE", "#38A169", "#D69E2E", "#805AD5"];

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, val], index) => ({
        name: name.replace(/-/g, " "),
        value: val,
        percent: Math.round((val / total) * 100),
        color: colors[index % colors.length],
      }));
  }, [orders, safeProducts]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-xs text-gray-500">
          Real-time performance summary and recent activities.
        </p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Total Revenue
            </span>
            <div className="rounded-lg bg-green-50 p-2 text-green-600">
              <FiDollarSign className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{formatPrice(totalRevenue)}</p>
          <span className="mt-1 flex items-center text-xs text-green-600">
            <FiTrendingUp className="mr-1 shrink-0" />
            Delivered: {formatPrice(deliveredRevenue)} ({deliveredCount})
          </span>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Total Orders
            </span>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <FiShoppingBag className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{orders.length}</p>
          <span className="mt-1 block text-xs text-gray-500">
            {activeOrderCount} active &bull; {deliveredCount} delivered
          </span>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Total Catalog Items
            </span>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <FiBox className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{safeProducts.length}</p>
          <span className="mt-1 block text-xs text-gray-500">Active catalog products</span>
        </div>

        <Link
          to="/admin/inventory"
          className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-red-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Low Stock &amp; Restock
            </span>
            <div className="rounded-lg bg-red-50 p-2 text-red-600 transition group-hover:bg-red-100">
              <FiBox className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{warningStockCount}</p>
          <span className="mt-1 block text-xs font-medium text-red-500 group-hover:underline">
            {outOfStockCount} Out of Stock &bull; {lowStockCount} Low Stock &rarr;
          </span>
        </Link>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SalesAnalyticsChart
            salesChartData={salesChartData}
            timeframe={chartTimeframe}
            setTimeframe={setChartTimeframe}
          />
        </div>

        <div>
          <CategoryDonutChart categoryBreakdown={categoryBreakdown} />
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
                {recentOrders.map((order) => {
                  const orderId = getOrderId(order);
                  const status = getOrderStatus(order);
                  return (
                    <tr key={orderId} className="hover:bg-gray-50">
                      <td className="py-3 font-semibold text-gray-900">{orderId}</td>
                      <td className="py-3">
                        <div>
                          <p className="font-medium text-gray-900">
                            {getOrderCustomerName(order)}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {getOrderCustomerEmail(order)}
                          </p>
                        </div>
                      </td>
                      <td className="py-3 text-gray-600">{order.items?.length || 0} item(s)</td>
                      <td className="py-3 font-bold text-gray-900">
                        {formatPrice(getOrderTotal(order))}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getOrderStatusBadgeClass(status)}`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="py-3 text-gray-400">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString()
                          : "Just now"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-gray-500">
            <p className="text-sm">No orders recorded yet.</p>
            <p className="text-xs text-gray-400">
              Place an order in the storefront to see it appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
