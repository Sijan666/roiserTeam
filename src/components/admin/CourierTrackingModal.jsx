import React, { useState, useEffect } from "react";
import { FiX, FiTruck, FiSave, FiLink, FiCheck } from "react-icons/fi";
import {
  getOrderId,
  getOrderStatus,
  getOrderCustomerName,
  getOrderCarrier,
  getOrderTrackingNumber,
  getOrderTrackingUrl,
  getOrderTrackingNotes,
  CARRIER_PRESETS,
} from "../../utils/orderHelpers";

export const CourierTrackingModal = ({ order, onSave, onClose }) => {
  const [carrier, setCarrier] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [updateStatusToShipped, setUpdateStatusToShipped] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (order) {
      const currentCarrier = getOrderCarrier(order) || "Steadfast Courier";
      setCarrier(currentCarrier);
      setTrackingNumber(getOrderTrackingNumber(order));
      setTrackingUrl(getOrderTrackingUrl(order));
      setAdminNotes(getOrderTrackingNotes(order));
      setUpdateStatusToShipped(getOrderStatus(order) === "Pending" || getOrderStatus(order) === "Processing");
    }
  }, [order]);

  if (!order) return null;

  const orderId = getOrderId(order);
  const currentStatus = getOrderStatus(order);

  // Auto-generate tracking URL when carrier changes or tracking number is typed
  const handleCarrierChange = (e) => {
    const selected = e.target.value;
    setCarrier(selected);
    const preset = CARRIER_PRESETS.find((p) => p.name === selected);
    if (preset && preset.trackUrl && trackingNumber.trim()) {
      setTrackingUrl(`${preset.trackUrl}${encodeURIComponent(trackingNumber.trim())}`);
    }
  };

  const handleTrackingNumberChange = (e) => {
    const val = e.target.value;
    setTrackingNumber(val);
    const preset = CARRIER_PRESETS.find((p) => p.name === carrier);
    if (preset && preset.trackUrl && val.trim()) {
      setTrackingUrl(`${preset.trackUrl}${encodeURIComponent(val.trim())}`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(orderId, {
      carrier: carrier.trim() || "Express Delivery",
      trackingNumber: trackingNumber.trim(),
      trackingUrl: trackingUrl.trim(),
      adminNotes: adminNotes.trim(),
      shippedAt: trackingNumber.trim() ? new Date().toISOString() : null,
      updateStatus: updateStatusToShipped ? "Shipped" : currentStatus,
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FiTruck className="text-xl" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Courier &amp; Delivery Tracking
              </h3>
              <p className="text-xs text-gray-500">
                Order #{orderId} &bull; {getOrderCustomerName(order)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Tracking Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {/* Carrier Preset Dropdown */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Select Courier Partner
            </label>
            <select
              value={carrier}
              onChange={handleCarrierChange}
              className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 font-medium text-gray-900 focus:border-blue-500 focus:bg-white focus:outline-none cursor-pointer"
            >
              {CARRIER_PRESETS.map((preset) => (
                <option key={preset.name} value={preset.name}>
                  {preset.name}
                </option>
              ))}
            </select>
          </div>

          {/* Tracking Number Input */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Courier Tracking Code / Consignment ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. ST-984210, PH-298412, DHL-498210..."
              value={trackingNumber}
              onChange={handleTrackingNumberChange}
              className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 font-mono text-xs font-semibold text-gray-900 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Tracking URL */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-gray-700">
                Public Tracking URL (Optional)
              </label>
              {trackingNumber.trim() && (
                <span className="text-[10px] text-blue-600 flex items-center gap-1">
                  <FiLink className="text-[9px]" /> Auto-generated based on carrier
                </span>
              )}
            </div>
            <input
              type="url"
              placeholder="https://carrier.com/track/..."
              value={trackingUrl}
              onChange={(e) => setTrackingUrl(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2 text-xs text-gray-700 focus:border-blue-500 focus:bg-white focus:outline-none font-mono"
            />
          </div>

          {/* Internal / Dispatch Notes */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Shipment / Internal Note
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Package handed to evening shift rider. Customer requested delivery after 4 PM."
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2 text-xs text-gray-700 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Option to automatically set status to Shipped */}
          {currentStatus !== "Shipped" && currentStatus !== "Delivered" && (
            <label className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/50 p-3 text-xs text-blue-900 cursor-pointer">
              <input
                type="checkbox"
                checked={updateStatusToShipped}
                onChange={(e) => setUpdateStatusToShipped(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <span className="font-medium">
                Automatically mark this order as <strong>"Shipped"</strong>
              </span>
            </label>
          )}

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saved}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
            >
              {saved ? (
                <>
                  <FiCheck className="text-sm" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <FiSave className="text-sm" />
                  <span>Save Tracking Info</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
