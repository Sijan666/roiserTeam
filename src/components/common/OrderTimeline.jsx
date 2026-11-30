import React, { useState } from "react";
import {
  FiCheckCircle,
  FiClock,
  FiPackage,
  FiTruck,
  FiHome,
  FiAlertCircle,
  FiCopy,
  FiCheck,
  FiExternalLink,
} from "react-icons/fi";
import {
  getOrderStatus,
  getOrderCarrier,
  getOrderTrackingNumber,
  getOrderTrackingUrl,
  getOrderTrackingNotes,
  getOrderShippedDate,
  getOrderDeliveredDate,
} from "../../utils/orderHelpers";

export const OrderTimeline = ({ order, compact = false }) => {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const status = getOrderStatus(order);
  const carrier = getOrderCarrier(order);
  const trackingNumber = getOrderTrackingNumber(order);
  const trackingUrl = getOrderTrackingUrl(order);
  const adminNotes = getOrderTrackingNotes(order);
  const shippedDate = getOrderShippedDate(order);
  const deliveredDate = getOrderDeliveredDate(order);

  const isCancelled = status === "Cancelled";

  const handleCopyTracking = () => {
    if (!trackingNumber) return;
    navigator.clipboard.writeText(trackingNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Determine stage progression
  // Stages: 1 = Placed, 2 = Processing, 3 = Shipped, 4 = Delivered
  let currentStage = 1;
  if (status === "Processing") currentStage = 2;
  if (status === "Shipped") currentStage = 3;
  if (status === "Delivered") currentStage = 4;

  const steps = [
    {
      id: "placed",
      stage: 1,
      title: "Order Placed",
      icon: FiClock,
      desc: "Order confirmed and logged into the system.",
      timestamp: order.createdAt
        ? new Date(order.createdAt).toLocaleString([], {
            dateStyle: "medium",
            timeStyle: "short",
          })
        : "Confirmed",
    },
    {
      id: "processing",
      stage: 2,
      title: "Order Processing",
      icon: FiPackage,
      desc: "Items gathered, inspected and packed at warehouse.",
      timestamp: currentStage >= 2 ? "Ready for dispatch" : "Pending processing",
    },
    {
      id: "shipped",
      stage: 3,
      title: "Shipped & In Transit",
      icon: FiTruck,
      desc: carrier
        ? `Handed over to ${carrier} for delivery.`
        : "Dispatched with courier partner.",
      timestamp: shippedDate
        ? new Date(shippedDate).toLocaleString([], {
            dateStyle: "medium",
            timeStyle: "short",
          })
        : currentStage >= 3
        ? "In Transit"
        : "Awaiting dispatch",
    },
    {
      id: "delivered",
      stage: 4,
      title: "Delivered",
      icon: FiHome,
      desc: "Parcel successfully delivered to your doorstep.",
      timestamp: deliveredDate
        ? new Date(deliveredDate).toLocaleString([], {
            dateStyle: "medium",
            timeStyle: "short",
          })
        : currentStage === 4
        ? "Delivered"
        : "Estimated 2-4 days",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Cancellation Banner */}
      {isCancelled && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          <FiAlertCircle className="text-lg text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Order Cancelled</p>
            <p className="mt-0.5 text-red-700">
              This order has been cancelled and is no longer being processed or shipped.
              {adminNotes && (
                <span className="block mt-1 italic">Note: "{adminNotes}"</span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Courier & Tracking ID Card (If tracking exists) */}
      {(carrier || trackingNumber) && !isCancelled && (
        <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-blue-50/70 p-4 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                <FiTruck className="text-xl" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-blue-900 uppercase tracking-wider">
                    Courier Partner:
                  </span>
                  <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-800">
                    {carrier || "Express Courier"}
                  </span>
                </div>
                {trackingNumber && (
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-xs text-gray-500">Tracking Code:</span>
                    <span className="font-mono text-sm font-bold text-gray-900 tracking-wide">
                      {trackingNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyTracking}
                      title="Copy Tracking Number"
                      className="inline-flex items-center gap-1 rounded bg-white px-1.5 py-0.5 text-[11px] font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 hover:text-gray-900 transition cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <FiCheck className="text-emerald-600" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <FiCopy />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Direct Tracking Portal Button if link available */}
            {trackingUrl && (
              <a
                href={trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition"
              >
                <span>Live Courier Portal</span>
                <FiExternalLink className="text-xs" />
              </a>
            )}
          </div>

          {adminNotes && (
            <div className="mt-3 border-t border-blue-200/60 pt-2.5 text-xs text-blue-950">
              <span className="font-semibold text-blue-900">Shipment Note: </span>
              <span className="italic">{adminNotes}</span>
            </div>
          )}
        </div>
      )}

      {/* Visual Timeline Steps */}
      <div className={`relative ${compact ? "py-2" : "py-4"}`}>
        <div className="relative flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-2">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted = !isCancelled && currentStage >= step.stage;
            const isCurrent = !isCancelled && currentStage === step.stage;

            // Step connector lines (Horizontal for desktop, Vertical for mobile)
            const isLast = idx === steps.length - 1;

            return (
              <div
                key={step.id}
                className="relative flex md:flex-col items-start md:items-center text-left md:text-center flex-1 gap-4 md:gap-2"
              >
                {/* Horizontal connector line on desktop */}
                {!isLast && (
                  <div
                    className={`hidden md:block absolute top-5 left-1/2 w-full h-0.5 -z-1 transition-colors duration-500 ${
                      !isCancelled && currentStage > step.stage
                        ? "bg-emerald-500"
                        : "bg-gray-200"
                    }`}
                  />
                )}

                {/* Vertical connector line on mobile */}
                {!isLast && (
                  <div
                    className={`md:hidden absolute left-5 top-10 w-0.5 h-16 -z-1 transition-colors duration-500 ${
                      !isCancelled && currentStage > step.stage
                        ? "bg-emerald-500"
                        : "bg-gray-200"
                    }`}
                  />
                )}

                {/* Step Icon Circle */}
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-300 shadow-xs ${
                    isCancelled
                      ? "bg-gray-100 text-gray-400 border-2 border-gray-200"
                      : isCompleted
                      ? isCurrent
                        ? "bg-emerald-600 text-white ring-4 ring-emerald-100"
                        : "bg-emerald-500 text-white"
                      : "bg-white text-gray-400 border-2 border-gray-200"
                  }`}
                >
                  {isCompleted && !isCurrent ? (
                    <FiCheckCircle className="text-lg" />
                  ) : (
                    <Icon className="text-base" />
                  )}
                </div>

                {/* Step Details */}
                <div className="flex-1 min-w-0 md:mt-2">
                  <div className="flex items-center md:justify-center gap-1.5">
                    <p
                      className={`text-xs font-bold ${
                        isCurrent
                          ? "text-emerald-700"
                          : isCompleted
                          ? "text-gray-900"
                          : "text-gray-400"
                      }`}
                    >
                      {step.title}
                    </p>
                    {isCurrent && (
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-gray-500 leading-tight">
                    {step.desc}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold text-gray-400">
                    {step.timestamp}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
