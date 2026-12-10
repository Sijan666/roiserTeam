import React, { useState, useRef } from "react";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiUploadCloud,
  FiDownload,
  FiFileText,
  FiCheck,
  FiAlertCircle,
} from "react-icons/fi";
import { useCatalog } from "../../hooks/useCatalog";
import { useCurrency } from "../../hooks/useCurrency";
import { exportToCSV, parseCSVText } from "../../utils/csvHelper";
import { getProductStock } from "../../utils/productHelpers";

export const AdminProducts = () => {
  const { products, addProduct, updateProduct, deleteProduct, categories } = useCatalog();
  const { formatPrice } = useCurrency();

  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(40);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const realCategories = categories.filter((c) => c.slug !== "all");

  // Bulk Upload State
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkStatus, setBulkStatus] = useState(null); // { type: 'success'|'error', message }
  const fileInputRef = useRef(null);

  // Single Product Form State
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    category: "womens-dresses",
    department: "Fashion",
    stockCount: 15,
    image: "",
    description: "",
  });

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      title: "",
      price: "",
      category: realCategories[0]?.slug || "womens-dresses",
      department: "Fashion",
      stockCount: 20,
      image:
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&auto=format&fit=crop&q=60",
      description: "Premium high quality apparel.",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      price: product.price,
      category: product.category,
      department: product.department || "Fashion",
      stockCount: getProductStock(product),
      image: product.image || "",
      description: product.description || "",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.price) return;

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        title: formData.title,
        price: Number(formData.price),
        category: formData.category,
        department: formData.department,
        stockCount: Number(formData.stockCount),
        inStock: Number(formData.stockCount) > 0,
        image: formData.image,
        description: formData.description,
      });
    } else {
      addProduct({
        title: formData.title,
        price: Number(formData.price),
        category: formData.category,
        department: formData.department,
        stockCount: Number(formData.stockCount),
        image: formData.image,
        description: formData.description,
      });
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      deleteProduct(id);
    }
  };

  // Export catalog to CSV
  const handleExportCSV = () => {
    if (!products.length) return;
    const rows = products.map((p) => ({
      ID: p.id,
      Title: p.title,
      Price: p.price,
      Category: p.category,
      Department: p.department || "Fashion",
      Stock: p.stockCount !== undefined ? p.stockCount : 15,
      ImageURL: p.image || "",
      Description: p.description || "",
    }));

    exportToCSV(rows, `Roiser_Products_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  // Download Sample CSV for Bulk Upload
  const handleDownloadSampleCSV = () => {
    const sample = [
      {
        Title: "Premium Linen Blazer",
        Price: 89.99,
        Category: "mens-shirts",
        Department: "Men's Fashion",
        Stock: 25,
        ImageURL: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500",
        Description: "Tailored comfortable summer linen blazer.",
      },
      {
        Title: "Silk Evening Gown",
        Price: 129.50,
        Category: "womens-dresses",
        Department: "Women's Fashion",
        Stock: 12,
        ImageURL: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500",
        Description: "Graceful luxury silk evening dress.",
      },
    ];

    exportToCSV(sample, "Roiser_Products_Sample_Template.csv");
  };

  // Bulk Upload File Handler
  const handleBulkFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith(".csv")) {
        setBulkStatus({ type: "error", message: "Please select a valid .csv file." });
        setBulkFile(null);
        return;
      }
      setBulkFile(file);
      setBulkStatus(null);
    }
  };

  const handleProcessBulkUpload = () => {
    if (!bulkFile) {
      setBulkStatus({ type: "error", message: "Please select a CSV file first." });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const parsed = parseCSVText(text);

        if (!parsed.length) {
          setBulkStatus({
            type: "error",
            message: "No valid product rows found in CSV. Please verify column headers.",
          });
          return;
        }

        let uploadedCount = 0;
        parsed.forEach((row) => {
          const title = row.title || row.name;
          const price = parseFloat(row.price);

          if (title && !isNaN(price)) {
            addProduct({
              title: title.trim(),
              price: price,
              category: (row.category || "womens-dresses").toLowerCase().trim(),
              department: row.department || "Fashion",
              stockCount: parseInt(row.stock || row.stockcount || "15", 10),
              image:
                row.imageurl ||
                row.image ||
                "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500",
              description: row.description || "",
            });
            uploadedCount++;
          }
        });

        setBulkStatus({
          type: "success",
          message: `Successfully imported ${uploadedCount} product(s) into your catalog!`,
        });
        setBulkFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      } catch (err) {
        setBulkStatus({
          type: "error",
          message: "Failed to parse CSV file. Error: " + err.message,
        });
      }
    };

    reader.readAsText(bulkFile);
  };

  const filtered = products.filter(
    (p) =>
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header & Action Buttons */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products Catalog</h1>
          <p className="text-xs text-gray-500">
            Manage inventory, upload single items, or import in bulk via CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Export to CSV */}
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs hover:bg-gray-50"
            title="Export full catalog to Excel / CSV"
          >
            <FiDownload className="text-sm text-green-600" />
            <span>Export CSV</span>
          </button>

          {/* Bulk Upload Button */}
          <button
            type="button"
            onClick={() => {
              setBulkStatus(null);
              setBulkFile(null);
              setIsBulkModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs hover:bg-gray-50"
          >
            <FiUploadCloud className="text-sm text-blue-600" />
            <span>Bulk CSV Upload</span>
          </button>

          {/* Single Add Product Button */}
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C53030] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#C93232]"
          >
            <FiPlus className="text-sm" />
            <span>Add Single Product</span>
          </button>
        </div>
      </div>

      {/* Search and stats */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <input
            type="text"
            placeholder="Search products by title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#E53E3E]"
          />
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
        </div>
        <span className="text-xs text-gray-500">Showing {filtered.length} products</span>
      </div>

      {/* Product Table */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="max-h-[calc(100vh-280px)] overflow-auto overscroll-contain">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 z-10 bg-[#F6F6F6] shadow-[0_1px_0_#E5E5E5]">
              <tr className="border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                <th className="sticky left-0 z-20 bg-[#F6F6F6] pb-3">Product</th>
                <th className="pb-3">Category</th>
                <th className="pb-3">Price</th>
                <th className="pb-3">Stock Status</th>
                <th className="sticky right-0 z-20 bg-[#F6F6F6] pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.slice(0, visibleCount).map((product) => {
                const stock = getProductStock(product);
                return (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="sticky left-0 z-[1] bg-white py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-11 overflow-hidden rounded-md border border-gray-100 bg-gray-50 shrink-0">
                          <img
                            src={product.image || "https://placehold.co/80"}
                            alt={product.title}
                            className="size-full object-cover"
                          />
                        </div>
                        <div className="max-w-xs truncate">
                          <p className="font-semibold text-gray-900 truncate">{product.title}</p>
                          <p className="text-[11px] text-gray-400">{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 capitalize text-gray-600">{product.category}</td>
                    <td className="py-3 font-bold text-gray-900">{formatPrice(product.price)}</td>
                    <td className="py-3">
                      {stock > 0 ? (
                        <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                          In Stock ({stock})
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                          Out of Stock
                        </span>
                      )}
                    </td>
                    <td className="sticky right-0 z-[1] bg-white py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(product)}
                          className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-900"
                          title="Edit"
                        >
                          <FiEdit2 className="text-sm" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product.id, product.title)}
                          className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                          title="Delete"
                        >
                          <FiTrash2 className="text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length > visibleCount && (
          <div className="mt-4 flex justify-center border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 40)}
              className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Load More ({filtered.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>

      {/* Single Product Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-900">
                {editingProduct ? "Edit Product" : "Add Single Product"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700">Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="mt-1 w-full rounded border border-gray-300 p-2.5 outline-none focus:border-[#E53E3E]"
                  placeholder="e.g. Classic Cotton Hoodie"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-700">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="mt-1 w-full rounded border border-gray-300 p-2.5 outline-none focus:border-[#E53E3E]"
                    placeholder="49.99"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700">Stock Count</label>
                  <input
                    type="number"
                    required
                    value={formData.stockCount}
                    onChange={(e) => setFormData({ ...formData, stockCount: e.target.value })}
                    className="mt-1 w-full rounded border border-gray-300 p-2.5 outline-none focus:border-[#E53E3E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-700">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="mt-1 w-full rounded border border-gray-300 p-2.5 outline-none focus:border-[#E53E3E]"
                  >
                    {realCategories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700">Image URL</label>
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="mt-1 w-full rounded border border-gray-300 p-2.5 outline-none focus:border-[#E53E3E]"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1 w-full rounded border border-gray-300 p-2.5 outline-none focus:border-[#E53E3E]"
                  placeholder="Product description..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded px-4 py-2 text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-[#C53030] px-4 py-2 font-semibold text-white hover:bg-[#C93232]"
                >
                  {editingProduct ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk CSV Upload Modal */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <FiUploadCloud className="text-blue-600 text-lg" />
                <h3 className="text-base font-bold text-gray-900">Bulk Product CSV Import</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsBulkModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <p className="text-gray-500">
                Upload a CSV spreadsheet with multiple products at once. Columns supported:{" "}
                <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">Title</code>,{" "}
                <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">Price</code>,{" "}
                <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">Category</code>,{" "}
                <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">Stock</code>,{" "}
                <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-800">ImageURL</code>.
              </p>

              {/* Sample Template Download */}
              <div className="flex items-center justify-between rounded-lg bg-blue-50 p-3 border border-blue-100">
                <div className="flex items-center gap-2 text-blue-700 font-medium">
                  <FiFileText className="text-base" />
                  <span>Download CSV Template</span>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadSampleCSV}
                  className="rounded bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700 transition"
                >
                  Download
                </button>
              </div>

              {/* File Upload Box */}
              <div className="rounded-xl border-2 border-dashed border-gray-300 p-6 text-center hover:border-gray-400 transition">
                <input
                  type="file"
                  accept=".csv"
                  ref={fileInputRef}
                  onChange={handleBulkFileChange}
                  className="hidden"
                  id="csv-file-input"
                />
                <label
                  htmlFor="csv-file-input"
                  className="cursor-pointer flex flex-col items-center"
                >
                  <FiUploadCloud className="text-3xl text-gray-400 mb-2" />
                  <span className="font-semibold text-gray-700">
                    {bulkFile ? bulkFile.name : "Click to select CSV file"}
                  </span>
                  <span className="text-[11px] text-gray-400 mt-0.5">
                    {bulkFile ? `${(bulkFile.size / 1024).toFixed(1)} KB` : "Supports .csv files"}
                  </span>
                </label>
              </div>

              {/* Status Alert */}
              {bulkStatus && (
                <div
                  className={`flex items-center gap-2 rounded-lg p-3 text-xs font-semibold ${
                    bulkStatus.type === "success"
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}
                >
                  {bulkStatus.type === "success" ? (
                    <FiCheck className="text-base shrink-0" />
                  ) : (
                    <FiAlertCircle className="text-base shrink-0" />
                  )}
                  <span>{bulkStatus.message}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBulkModalOpen(false)}
                  className="rounded px-4 py-2 text-gray-600 hover:bg-gray-100"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleProcessBulkUpload}
                  disabled={!bulkFile}
                  className="rounded bg-[#C53030] px-4 py-2 font-semibold text-white hover:bg-[#C93232] disabled:opacity-50 transition"
                >
                  Upload & Import
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
