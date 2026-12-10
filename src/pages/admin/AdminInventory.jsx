import React, { useState, useMemo } from "react";
import {
  FiAlertTriangle,
  FiBox,
  FiCheck,
  FiDollarSign,
  FiDownload,
  FiLayers,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiTrendingUp,
} from "react-icons/fi";
import { useCatalog } from "../../hooks/useCatalog";
import { exportToCSV } from "../../utils/csvHelper";
import { getProductStock } from "../../utils/productHelpers";

export const AdminInventory = () => {
  const { products, updateProduct, batchUpdateStock, loading } = useCatalog();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState("critical"); // "critical", "out", "low", "healthy", "all"
  const [sortBy, setSortBy] = useState("stock_asc");
  const [threshold, setThreshold] = useState(5);
  const [selectedIds, setSelectedIds] = useState([]);
  const [batchAmount, setBatchAmount] = useState(10);
  const [editingStock, setEditingStock] = useState({}); // { [productId]: value }
  const [notification, setNotification] = useState(null);

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  // Unique categories for filter
  const categoriesList = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [products]);

  // Inventory Metrics
  const metrics = useMemo(() => {
    let totalUnits = 0;
    let totalValue = 0;
    let outOfStockCount = 0;
    let lowStockCount = 0;
    let healthyCount = 0;

    products.forEach((p) => {
      const stock = getProductStock(p);
      const price = Number(p.price ?? 0);
      totalUnits += stock;
      totalValue += stock * price;

      if (stock === 0) {
        outOfStockCount++;
      } else if (stock <= threshold) {
        lowStockCount++;
      } else {
        healthyCount++;
      }
    });

    return {
      totalUnits,
      totalValue,
      outOfStockCount,
      lowStockCount,
      healthyCount,
      totalCatalog: products.length,
    };
  }, [products, threshold]);

  // Filtered and Sorted products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const stock = getProductStock(p);

        // Stock filter
        if (stockFilter === "out" && stock !== 0) return false;
        if (stockFilter === "low" && (stock === 0 || stock > threshold)) return false;
        if (stockFilter === "critical" && stock > threshold) return false; // combines out + low
        if (stockFilter === "healthy" && stock <= threshold) return false;

        // Category filter
        if (selectedCategory !== "all" && p.category !== selectedCategory) return false;

        // Search filter
        if (search.trim()) {
          const q = search.toLowerCase();
          const matchTitle = (p.title || "").toLowerCase().includes(q);
          const matchBrand = (p.brand || "").toLowerCase().includes(q);
          const matchSku = (p.additionalInfo?.sku || "").toLowerCase().includes(q);
          if (!matchTitle && !matchBrand && !matchSku) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const stockA = getProductStock(a);
        const stockB = getProductStock(b);
        const priceA = Number(a.price ?? 0);
        const priceB = Number(b.price ?? 0);

        if (sortBy === "stock_asc") return stockA - stockB;
        if (sortBy === "stock_desc") return stockB - stockA;
        if (sortBy === "price_desc") return priceB - priceA;
        if (sortBy === "price_asc") return priceA - priceB;
        if (sortBy === "title_asc") return (a.title || "").localeCompare(b.title || "");
        return 0;
      });
  }, [products, stockFilter, selectedCategory, search, sortBy, threshold]);

  // Quick Restock Handler (+5, +10, +25, etc.)
  const handleQuickAdd = (product, amount) => {
    const currentStock = getProductStock(product);
    const nextStock = currentStock + amount;
    updateProduct(product.id, { stockCount: nextStock });
    showNotification(`Restocked +${amount} units for "${product.title}". New stock: ${nextStock}`);
  };

  // Direct Stock Save Handler
  const handleSaveInlineStock = (product) => {
    const val = editingStock[product.id];
    if (val === undefined || val === "") return;
    const nextStock = Math.max(0, parseInt(val, 10) || 0);
    updateProduct(product.id, { stockCount: nextStock });
    setEditingStock((prev) => {
      const next = { ...prev };
      delete next[product.id];
      return next;
    });
    showNotification(`Updated stock to ${nextStock} for "${product.title}"`);
  };

  // Batch Restock Handler
  const handleBatchRestock = () => {
    if (!selectedIds.length) return;
    const amount = Math.max(1, parseInt(batchAmount, 10) || 10);
    const updates = selectedIds.map((id) => {
      const item = products.find((p) => p.id === id);
      const current = getProductStock(item);
      return { id, stockCount: current + amount };
    });

    batchUpdateStock(updates);
    showNotification(`Successfully added +${amount} units to ${selectedIds.length} selected products!`);
    setSelectedIds([]);
  };

  // Selection handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredProducts.map((p) => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Export Low Stock CSV
  const handleExportLowStock = () => {
    const urgentItems = products.filter(
      (p) => getProductStock(p) <= threshold
    );

    if (!urgentItems.length) {
      alert(`No products found with stock <= ${threshold}. All products are adequately stocked!`);
      return;
    }

    const data = urgentItems.map((p) => {
      const stock = getProductStock(p);
      const price = Number(p.price ?? 0);
      return {
        "Product ID": p.id,
        "Product Title": p.title,
        "Brand": p.brand || "Roiser",
        "Category": p.category || "General",
        "SKU": p.additionalInfo?.sku || "N/A",
        "Unit Price ($)": price.toFixed(2),
        "Current Stock": stock,
        "Status": stock === 0 ? "OUT OF STOCK" : "CRITICAL LOW",
        "Restock Recommended": Math.max(20, threshold * 3) - stock,
      };
    });

    exportToCSV(data, `Roiser_Low_Stock_Report_${new Date().toISOString().split("T")[0]}.csv`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-medium text-white shadow-2xl transition-all">
          <FiCheck className="text-emerald-400 text-lg shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Low Stock & Quick Restock
            </h1>
            {metrics.outOfStockCount + metrics.lowStockCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                <FiAlertTriangle className="text-xs" />
                {metrics.outOfStockCount + metrics.lowStockCount} Need Attention
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Real-time warehouse inventory levels. Monitor depleted items and restock stock counts with one click.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 shadow-2xs">
            <span className="font-medium text-gray-500">Alert Threshold:</span>
            <select
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="bg-transparent font-bold text-gray-800 focus:outline-none cursor-pointer"
            >
              <option value={3}>≤ 3 units</option>
              <option value={5}>≤ 5 units (Standard)</option>
              <option value={10}>≤ 10 units</option>
              <option value={15}>≤ 15 units</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleExportLowStock}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-2xs hover:bg-gray-50 transition"
          >
            <FiDownload className="text-gray-500 text-sm" />
            <span>Export Low Stock Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Out of Stock Card */}
        <div
          onClick={() => setStockFilter("out")}
          className={`cursor-pointer rounded-2xl border p-5 transition hover:shadow-md ${
            stockFilter === "out"
              ? "border-red-500 bg-red-50/50 shadow-xs"
              : "border-gray-200 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-red-600">
              Out of Stock (0)
            </span>
            <div className="rounded-xl bg-red-100 p-2.5 text-red-600">
              <FiAlertTriangle className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
            {metrics.outOfStockCount}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Products completely sold out
          </p>
        </div>

        {/* Low Stock Warning Card */}
        <div
          onClick={() => setStockFilter("low")}
          className={`cursor-pointer rounded-2xl border p-5 transition hover:shadow-md ${
            stockFilter === "low"
              ? "border-amber-500 bg-amber-50/50 shadow-xs"
              : "border-gray-200 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">
              Critical Low (1 - {threshold})
            </span>
            <div className="rounded-xl bg-amber-100 p-2.5 text-amber-600">
              <FiTrendingUp className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
            {metrics.lowStockCount}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Close to running out soon
          </p>
        </div>

        {/* Total Warehouse Units */}
        <div
          onClick={() => setStockFilter("all")}
          className={`cursor-pointer rounded-2xl border p-5 transition hover:shadow-md ${
            stockFilter === "all"
              ? "border-blue-500 bg-blue-50/50 shadow-xs"
              : "border-gray-200 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Total Units In Stock
            </span>
            <div className="rounded-xl bg-blue-100 p-2.5 text-blue-600">
              <FiBox className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
            {metrics.totalUnits.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Across {metrics.totalCatalog} catalog listings
          </p>
        </div>

        {/* Total Inventory Asset Value */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              Total Inventory Value
            </span>
            <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-600">
              <FiDollarSign className="text-lg" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
            ${metrics.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Wholesale / retail merchandise value
          </p>
        </div>
      </div>

      {/* Batch Restock Toolbar (Active when items are checked) */}
      {selectedIds.length > 0 && (
        <div className="sticky top-[120px] z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/95 p-4 shadow-lg backdrop-blur-md lg:top-20">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
              {selectedIds.length}
            </span>
            <span className="text-sm font-semibold text-blue-950">
              {selectedIds.length} product{selectedIds.length > 1 ? "s" : ""} selected for restock
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-blue-900">Add Units:</span>
              <input
                type="number"
                min="1"
                max="500"
                value={batchAmount}
                onChange={(e) => setBatchAmount(e.target.value)}
                className="w-20 rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 text-center text-sm font-semibold text-gray-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleBatchRestock}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition cursor-pointer"
            >
              <FiRefreshCw className="text-sm" />
              <span>Apply Restock (+{batchAmount})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Filter and Tab Controls */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-2xs space-y-4">
        {/* Quick Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 pb-3">
          <button
            type="button"
            onClick={() => setStockFilter("low")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              stockFilter === "low"
                ? "bg-amber-100 text-amber-900"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span>Critical Low (1 - {threshold})</span>
            <span className="rounded-full bg-amber-200/80 px-1.5 py-0.2 text-[10px] text-amber-900">
              {metrics.lowStockCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStockFilter("out")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              stockFilter === "out"
                ? "bg-red-100 text-red-900"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span>Out of Stock (0)</span>
            <span className="rounded-full bg-red-200 px-1.5 py-0.2 text-[10px] text-red-900">
              {metrics.outOfStockCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStockFilter("critical")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              stockFilter === "critical"
                ? "bg-rose-100 text-rose-900"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span>All Warnings (≤ {threshold})</span>
            <span className="rounded-full bg-rose-200 px-1.5 py-0.2 text-[10px] text-rose-900">
              {metrics.outOfStockCount + metrics.lowStockCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStockFilter("healthy")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              stockFilter === "healthy"
                ? "bg-emerald-100 text-emerald-900"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span>Healthy Stock (&gt; {threshold})</span>
            <span className="rounded-full bg-emerald-200 px-1.5 py-0.2 text-[10px] text-emerald-900">
              {metrics.healthyCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStockFilter("all")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              stockFilter === "all"
                ? "bg-gray-900 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span>All Items</span>
            <span className="rounded-full bg-gray-200 px-1.5 py-0.2 text-[10px] text-gray-800">
              {metrics.totalCatalog}
            </span>
          </button>
        </div>

        {/* Search, Category, Sort */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {/* Search Input */}
          <div className="relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              placeholder="Search product, brand, SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-9 pr-4 py-2 text-xs font-medium text-gray-900 focus:border-red-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Category Dropdown */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2 text-xs font-medium text-gray-700 focus:border-red-500 focus:bg-white focus:outline-none cursor-pointer capitalize"
            >
              <option value="all">All Categories</option>
              {categoriesList.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.replace(/-/g, " ")}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2 text-xs font-medium text-gray-700 focus:border-red-500 focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="stock_asc">Stock: Low to High (Urgent first)</option>
              <option value="stock_desc">Stock: High to Low</option>
              <option value="price_desc">Price: Highest First</option>
              <option value="price_asc">Price: Lowest First</option>
              <option value="title_asc">Alphabetical: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-2xs">
        {loading ? (
          <div className="py-20 text-center text-sm text-gray-500">
            Loading warehouse catalog...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <FiBox className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-3 text-sm font-semibold text-gray-900">
              No products match this stock filter
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Try switching tabs to "All Items" or clearing your search query.
            </p>
            <button
              type="button"
              onClick={() => {
                setStockFilter("all");
                setSearch("");
                setSelectedCategory("all");
              }}
              className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-800 transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="max-h-[calc(100vh-320px)] overflow-auto overscroll-contain">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 z-10 border-b border-[#E5E5E5] bg-[#F6F6F6] text-[11px] font-bold uppercase tracking-wider text-[#595D62] shadow-[0_1px_0_#E5E5E5]">
                <tr>
                  <th className="sticky left-0 z-20 bg-[#F6F6F6] py-3.5 pl-4 pr-2 w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all products"
                      checked={
                        filteredProducts.length > 0 &&
                        filteredProducts.every((p) => selectedIds.includes(p.id))
                      }
                      onChange={handleSelectAll}
                      className="rounded text-red-600 focus:ring-red-500 cursor-pointer"
                    />
                  </th>
                  <th className="py-3.5 px-3">Product</th>
                  <th className="py-3.5 px-3">Category & SKU</th>
                  <th className="py-3.5 px-3">Price</th>
                  <th className="py-3.5 px-3">Stock Level & Status</th>
                  <th className="py-3.5 px-3">Inventory Value</th>
                  <th className="sticky right-0 z-20 bg-[#F6F6F6] py-3.5 px-4 text-right">Quick Restock Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map((p) => {
                  const stock = getProductStock(p);
                  const price = Number(p.price ?? 0);
                  const itemValue = stock * price;
                  const isSelected = selectedIds.includes(p.id);

                  // Stock bar calculation (max scale 30)
                  const barPercent = Math.min(100, Math.round((stock / 25) * 100));
                  let barColor = "bg-emerald-500";
                  let statusBadge = (
                    <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      In Stock
                    </span>
                  );

                  if (stock === 0) {
                    barColor = "bg-red-500";
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-pulse" />
                        Out of Stock
                      </span>
                    );
                  } else if (stock <= threshold) {
                    barColor = "bg-amber-500";
                    statusBadge = (
                      <span className="inline-flex items-center rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        Critical ({stock})
                      </span>
                    );
                  }

                  const isInlineEditing = editingStock[p.id] !== undefined;

                  return (
                    <tr
                      key={p.id}
                      className={`transition hover:bg-gray-50/75 ${
                        isSelected ? "bg-blue-50/40" : stock === 0 ? "bg-red-50/20" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3 pl-4 pr-2">
                        <input
                          type="checkbox"
                          aria-label={`Select product ${p.title}`}
                          checked={isSelected}
                          onChange={() => handleToggleSelect(p.id)}
                          className="rounded text-red-600 focus:ring-red-500 cursor-pointer"
                        />
                      </td>

                      {/* Product Thumbnail & Title */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=120"}
                            alt={p.title}
                            className="h-11 w-11 shrink-0 rounded-lg object-cover border border-gray-200"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-semibold text-gray-900" title={p.title}>
                              {p.title}
                            </p>
                            <p className="text-[11px] text-gray-400">
                              {p.brand || "Roiser"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category & SKU */}
                      <td className="py-3 px-3">
                        <p className="font-medium text-gray-700 capitalize">
                          {p.category || "General"}
                        </p>
                        <p className="text-[10px] text-gray-400 font-mono">
                          {p.additionalInfo?.sku || `SKU-${p.id.slice(-6)}`}
                        </p>
                      </td>

                      {/* Unit Price */}
                      <td className="py-3 px-3 font-semibold text-gray-900">
                        ${price.toFixed(2)}
                      </td>

                      {/* Stock Level & Visual Bar */}
                      <td className="py-3 px-3">
                        <div className="space-y-1.5 w-36">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-gray-900 text-xs">
                              {stock} units
                            </span>
                            {statusBadge}
                          </div>
                          {/* Mini Progress Bar */}
                          <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${barColor}`}
                              style={{ width: `${Math.max(5, barPercent)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Stock Asset Value */}
                      <td className="py-3 px-3 text-gray-600 font-medium">
                        ${itemValue.toFixed(2)}
                      </td>

                      {/* Quick Restock Actions */}
                      <td className="sticky right-0 z-[1] bg-white py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quick +5 */}
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(p, 5)}
                            title="Add 5 units"
                            className="rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] font-semibold text-gray-700 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                          >
                            +5
                          </button>

                          {/* Quick +10 */}
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(p, 10)}
                            title="Add 10 units"
                            className="rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] font-semibold text-gray-700 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                          >
                            +10
                          </button>

                          {/* Quick +25 */}
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(p, 25)}
                            title="Add 25 units"
                            className="rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] font-semibold text-gray-700 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                          >
                            +25
                          </button>

                          {/* Direct Inline Stock Input */}
                          <div className="flex items-center gap-1 ml-1 pl-1 border-l border-gray-200">
                            <input
                              type="number"
                              min="0"
                              max="9999"
                              value={
                                isInlineEditing ? editingStock[p.id] : stock
                              }
                              onChange={(e) =>
                                setEditingStock((prev) => ({
                                  ...prev,
                                  [p.id]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveInlineStock(p);
                              }}
                              className={`w-14 rounded-md border px-1.5 py-1 text-center font-bold text-xs focus:outline-none ${
                                isInlineEditing
                                  ? "border-blue-500 bg-blue-50/50 text-blue-900"
                                  : "border-gray-200 bg-gray-50 text-gray-800"
                              }`}
                            />
                            {isInlineEditing && (
                              <button
                                type="button"
                                onClick={() => handleSaveInlineStock(p)}
                                title="Confirm new stock"
                                className="rounded-md bg-emerald-600 p-1 text-white hover:bg-emerald-700 transition cursor-pointer"
                              >
                                <FiCheck className="text-xs" />
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer info */}
        <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/50 px-4 py-3 text-xs text-gray-500">
          <span>
            Showing <strong>{filteredProducts.length}</strong> of <strong>{products.length}</strong> catalog items
          </span>
          <span className="text-[11px] text-gray-400">
            Changes persist automatically to your store catalog
          </span>
        </div>
      </div>
    </div>
  );
};
