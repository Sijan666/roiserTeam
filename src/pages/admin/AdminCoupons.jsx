import React, { useState } from "react";
import { FiPlus, FiTrash2, FiTag, FiCheck, FiX, FiCopy } from "react-icons/fi";
import { useCart } from "../../hooks/useCart";

export const AdminCoupons = () => {
  const { storeCoupons, addStoreCoupon, updateStoreCoupon, deleteStoreCoupon } = useCart();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);
  const [formError, setFormError] = useState(null);

  // Form State
  const [code, setCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState("20");
  const [label, setLabel] = useState("");
  const [minPurchase, setMinPurchase] = useState("0");

  const handleOpenAdd = () => {
    setCode("");
    setDiscountPercent("20");
    setLabel("");
    setMinPurchase("0");
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleCopy = (couponCode) => {
    navigator.clipboard.writeText(couponCode);
    setCopiedCode(couponCode);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const normalizedCode = code.trim().toUpperCase();
    const percentNum = Number(discountPercent);
    if (!normalizedCode || Number.isNaN(percentNum) || percentNum < 1 || percentNum > 100) {
      setFormError("Please enter a valid code and a discount between 1% and 100%.");
      return;
    }

    if ((storeCoupons || []).some((c) => c.code.toUpperCase() === normalizedCode)) {
      setFormError(`Promo code "${normalizedCode}" already exists.`);
      return;
    }

    addStoreCoupon({
      code: normalizedCode,
      discountRate: percentNum / 100,
      label: label.trim() || `${percentNum}% Promotional Discount`,
      minPurchase: Number(minPurchase || 0),
      isActive: true,
    });

    setFormError(null);
    setIsModalOpen(false);
  };

  const handleToggleStatus = (id, currentStatus) => {
    updateStoreCoupon(id, { isActive: !currentStatus });
  };

  const handleDelete = (id, couponCode) => {
    if (window.confirm(`Are you sure you want to delete coupon "${couponCode}"?`)) {
      deleteStoreCoupon(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Coupons & Promo Codes</h1>
          <p className="text-xs text-gray-500">Create, manage and activate special discount offers for customers.</p>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center gap-2 rounded-lg bg-[#C53030] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#C93232]"
        >
          <FiPlus className="text-sm" />
          <span>Create New Coupon</span>
        </button>
      </div>

      {/* Coupons Table */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="max-h-[calc(100vh-280px)] overflow-auto overscroll-contain">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 z-10 bg-[#F6F6F6] shadow-[0_1px_0_#E5E5E5]">
              <tr className="border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                <th className="sticky left-0 z-20 bg-[#F6F6F6] pb-3">Promo Code</th>
                <th className="pb-3">Discount Rate</th>
                <th className="pb-3">Min Order</th>
                <th className="pb-3">Description</th>
                <th className="pb-3">Status</th>
                <th className="sticky right-0 z-20 bg-[#F6F6F6] pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(storeCoupons || []).map((coupon) => {
                const percent = Math.round(coupon.discountRate * 100);
                return (
                  <tr key={coupon.id} className="hover:bg-gray-50">
                    <td className="sticky left-0 z-[1] bg-white py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-2.5 py-1 font-mono text-xs font-bold text-[#C53030]">
                          <FiTag className="text-xs" />
                          {coupon.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(coupon.code)}
                          title="Copy Code"
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <FiCopy className="text-xs" />
                        </button>
                        {copiedCode === coupon.code && (
                          <span className="text-[10px] text-green-600 font-semibold">Copied!</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 font-bold text-gray-900 text-sm">{percent}% OFF</td>
                    <td className="py-3.5 text-gray-600">
                      {coupon.minPurchase > 0 ? `$${coupon.minPurchase}` : "No minimum"}
                    </td>
                    <td className="py-3.5 text-gray-500">{coupon.label}</td>
                    <td className="py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(coupon.id, coupon.isActive)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition ${
                          coupon.isActive !== false
                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        }`}
                      >
                        {coupon.isActive !== false ? <FiCheck className="text-xs" /> : <FiX className="text-xs" />}
                        <span>{coupon.isActive !== false ? "Active" : "Disabled"}</span>
                      </button>
                    </td>
                    <td className="sticky right-0 z-[1] bg-white py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(coupon.id, coupon.code)}
                        className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete Coupon"
                      >
                        <FiTrash2 className="text-sm" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Coupon Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-900">Create New Promo Code</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              {formError && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {formError}
                </div>
              )}
              <div>
                <label className="block font-semibold text-gray-700">Promo Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="mt-1 w-full rounded border border-gray-300 p-2.5 font-mono uppercase font-bold outline-none focus:border-[#E53E3E]"
                  placeholder="e.g. FLASH25, SUMMER50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-700">Discount (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    className="mt-1 w-full rounded border border-gray-300 p-2.5 outline-none focus:border-[#E53E3E]"
                    placeholder="25"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700">Min Order ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={minPurchase}
                    onChange={(e) => setMinPurchase(e.target.value)}
                    className="mt-1 w-full rounded border border-gray-300 p-2.5 outline-none focus:border-[#E53E3E]"
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700">Description / Label</label>
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className="mt-1 w-full rounded border border-gray-300 p-2.5 outline-none focus:border-[#E53E3E]"
                  placeholder="e.g. 25% Flash Summer Sale"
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
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
