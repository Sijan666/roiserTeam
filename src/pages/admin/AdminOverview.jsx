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
    const colors = ["#E53E3E", "#1A1A1A", "#74787C", "#B8B8B8", "#E7A5A5"];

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
    <div className="min-w-0 space-y-5 overflow-x-clip sm:space-y-6">
      <header className="site-page-enter flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C53030]">Store performance</p><h1 className="mt-1 font-Jost text-2xl font-bold tracking-tight text-[#1A1A1A] sm:text-3xl">Dashboard Overview</h1><p className="mt-1 text-xs text-[#595D62] sm:text-sm">A live view of sales, orders and inventory.</p></div>
        <Link to="/admin/orders" className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-4 py-2 text-xs font-semibold text-[#1A1A1A] transition-colors hover:border-[#E53E3E] hover:text-[#C53030]">View orders <FiArrowUpRight aria-hidden="true" /></Link>
      </header>

      <section aria-label="Store key metrics" style={{ animationDelay: "70ms" }} className="site-page-enter grid min-w-0 grid-cols-12 gap-3 sm:gap-4 lg:gap-5">
        <article className="col-span-12 min-w-0 rounded-3xl border border-[#1A1A1A] bg-[#1A1A1A] p-5 text-white shadow-sm sm:col-span-6 lg:col-span-3 sm:p-6">
          <div className="flex items-center justify-between gap-2"><span className="text-xs font-medium text-white/65">Total Revenue</span><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white"><FiDollarSign /></span></div>
          <p className="mt-5 break-words font-Jost text-2xl font-bold tracking-tight sm:text-3xl">{formatPrice(totalRevenue)}</p>
          <span className="mt-2 flex flex-wrap items-center gap-1 text-[11px] text-emerald-300"><FiTrendingUp className="shrink-0" /> Delivered {formatPrice(deliveredRevenue)} · {deliveredCount}</span>
        </article>
        <article className="col-span-12 min-w-0 rounded-3xl border border-[#E5E5E5] bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md sm:col-span-6 lg:col-span-3 sm:p-6">
          <div className="flex items-center justify-between gap-2"><span className="text-xs font-medium text-[#595D62]">Total Orders</span><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F6F6F6] text-[#1A1A1A]"><FiShoppingBag /></span></div>
          <p className="mt-5 font-Jost text-2xl font-bold tracking-tight text-[#1A1A1A] sm:text-3xl">{orders.length}</p><p className="mt-2 text-[11px] text-[#595D62]">{activeOrderCount} active · {deliveredCount} delivered</p>
        </article>
        <article className="col-span-12 min-w-0 rounded-3xl border border-[#E5E5E5] bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md sm:col-span-6 lg:col-span-3 sm:p-6">
          <div className="flex items-center justify-between gap-2"><span className="text-xs font-medium text-[#595D62]">Catalog Items</span><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F6F6F6] text-[#1A1A1A]"><FiBox /></span></div>
          <p className="mt-5 font-Jost text-2xl font-bold tracking-tight text-[#1A1A1A] sm:text-3xl">{safeProducts.length}</p><p className="mt-2 text-[11px] text-[#595D62]">Active catalog products</p>
        </article>
        <Link to="/admin/inventory" className="col-span-12 min-w-0 rounded-3xl border border-[#E5E5E5] bg-white p-5 shadow-sm transition-colors transition-shadow duration-200 hover:border-[#E53E3E]/40 hover:shadow-md sm:col-span-6 lg:col-span-3 sm:p-6">
          <div className="flex items-center justify-between gap-2"><span className="text-xs font-medium text-[#595D62]">Low Stock &amp; Restock</span><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-red-50 text-[#C53030]"><FiBox /></span></div>
          <p className="mt-5 font-Jost text-2xl font-bold tracking-tight text-[#1A1A1A] sm:text-3xl">{warningStockCount}</p><p className="mt-2 text-[11px] font-medium text-[#C53030]">{outOfStockCount} out · {lowStockCount} low · Review inventory <FiArrowUpRight className="inline" /></p>
        </Link>
      </section>

      <section style={{ animationDelay: "130ms" }} className="site-page-enter grid min-w-0 grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="min-w-0 lg:col-span-8"><SalesAnalyticsChart salesChartData={salesChartData} timeframe={chartTimeframe} setTimeframe={setChartTimeframe} /></div>
        <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-40 lg:self-start lg:col-span-4">
          <section className="min-w-0 rounded-3xl border border-[#E5E5E5] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4"><div><h2 className="font-Jost text-lg font-bold text-[#1A1A1A]">Live Activity</h2><p className="mt-0.5 text-xs text-[#595D62]">Most recent customer orders</p></div><span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-[#C53030]">{orders.length} total</span></div>
            {recentOrders.length ? <ul className="divide-y divide-[#F0F0F0]">{recentOrders.slice(0, 4).map((order) => { const id = getOrderId(order); const status = getOrderStatus(order); return <li key={id} className="flex min-w-0 items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate text-xs font-semibold text-[#1A1A1A]">{getOrderCustomerName(order)}</p><p className="truncate text-[10px] text-[#595D62]">Order #{id}</p></div><span className={`shrink-0 rounded-full border px-2 py-1 text-[9px] font-bold uppercase ${getOrderStatusBadgeClass(status)}`}>{status}</span></li>; })}</ul> : <p className="py-6 text-center text-xs text-[#595D62]">No recent activity yet.</p>}
            <Link to="/admin/orders" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#C53030] hover:underline">Manage orders <FiArrowUpRight aria-hidden="true" /></Link>
          </section>
          <section className="min-w-0 flex-1 rounded-3xl border border-[#E5E5E5] bg-[#F6F6F6] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><div><h2 className="font-Jost text-lg font-bold text-[#1A1A1A]">Quick Actions</h2><p className="mt-0.5 text-xs text-[#595D62]">Jump into store management</p></div><FiArrowUpRight className="text-[#C53030]" aria-hidden="true" /></div>
            <div className="mt-4 grid grid-cols-2 gap-2"><Link to="/admin/products" className="rounded-2xl border border-[#E5E5E5] bg-white px-3 py-3 text-xs font-semibold text-[#1A1A1A] transition-colors hover:border-[#E53E3E]/50 hover:text-[#C53030]">Products</Link><Link to="/admin/inventory" className="rounded-2xl border border-[#E5E5E5] bg-white px-3 py-3 text-xs font-semibold text-[#1A1A1A] transition-colors hover:border-[#E53E3E]/50 hover:text-[#C53030]">Inventory</Link><Link to="/admin/coupons" className="rounded-2xl border border-[#E5E5E5] bg-white px-3 py-3 text-xs font-semibold text-[#1A1A1A] transition-colors hover:border-[#E53E3E]/50 hover:text-[#C53030]">Coupons</Link><Link to="/admin/banners" className="rounded-2xl border border-[#E5E5E5] bg-white px-3 py-3 text-xs font-semibold text-[#1A1A1A] transition-colors hover:border-[#E53E3E]/50 hover:text-[#C53030]">Store Banners</Link></div>
          </section>
        </aside>
      </section>

      <section style={{ animationDelay: "190ms" }} className="site-page-enter grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="min-w-0 lg:col-span-5"><CategoryDonutChart categoryBreakdown={categoryBreakdown} /></div>
        <section className="min-w-0 rounded-3xl border border-[#E5E5E5] bg-white p-4 shadow-sm sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-4"><div><h2 className="font-Jost text-lg font-bold text-[#1A1A1A]">Recent Customer Orders</h2><p className="text-xs text-[#595D62]">Latest checkout activity</p></div><Link to="/admin/orders" className="flex items-center gap-1 text-xs font-semibold text-[#C53030] hover:underline"><span>View All</span><FiArrowUpRight /></Link></div>
          {recentOrders.length > 0 ? <div className="mt-4 max-h-[calc(100vh-320px)] max-w-full overflow-auto overscroll-contain"><table className="w-full min-w-[610px] text-left text-xs"><thead className="sticky top-0 z-10 bg-[#F6F6F6] shadow-[0_1px_0_#E5E5E5]"><tr className="border-b border-[#E5E5E5] text-[10px] font-semibold uppercase tracking-wider text-[#595D62]"><th className="sticky left-0 z-20 bg-[#F6F6F6] pb-3 pr-3">Order ID</th><th className="pb-3 pr-3">Customer</th><th className="pb-3 pr-3">Items</th><th className="pb-3 pr-3">Total</th><th className="pb-3 pr-3">Status</th><th className="pb-3">Date</th></tr></thead><tbody className="divide-y divide-[#F0F0F0]">{recentOrders.map((order) => { const orderId = getOrderId(order); const status = getOrderStatus(order); return <tr key={orderId} className="transition-colors hover:bg-[#FAFAFA]"><td className="sticky left-0 z-[1] bg-white py-3 pr-3 font-semibold text-[#1A1A1A]">{orderId}</td><td className="max-w-36 py-3 pr-3"><p className="truncate font-medium text-[#1A1A1A]">{getOrderCustomerName(order)}</p><p className="truncate text-[10px] text-[#595D62]">{getOrderCustomerEmail(order)}</p></td><td className="py-3 pr-3 text-[#595D62]">{order.items?.length || 0} item(s)</td><td className="py-3 pr-3 font-bold text-[#1A1A1A]">{formatPrice(getOrderTotal(order))}</td><td className="py-3 pr-3"><span className={`inline-block rounded-full border px-2 py-1 text-[9px] font-bold uppercase tracking-wider ${getOrderStatusBadgeClass(status)}`}>{status}</span></td><td className="whitespace-nowrap py-3 text-[#595D62]">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "Just now"}</td></tr>; })}</tbody></table></div> : <div className="py-10 text-center text-[#595D62]"><p className="text-sm">No orders recorded yet.</p><p className="mt-1 text-xs">Place an order in the storefront to see it appear here.</p></div>}
        </section>
      </section>
    </div>
  );
};
