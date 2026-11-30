import React from "react";
import { FiX, FiPackage, FiTruck } from "react-icons/fi";
import { OrderTimeline } from "./OrderTimeline";
import {
  getOrderId,
  getOrderStatus,
  getOrderTotal,
  getOrderStatusBadgeClass,
} from "../../utils/orderHelpers";
import { useCurrency } from "../../hooks/useCurrency";

export const OrderTrackingModal = ({ order, onClose }) => {
  const { formatPrice } = useCurrency();

  if (!order) return null;

  const orderId = getOrderId(order);
  const status = getOrderStatus(order);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs transition-opacity animate-fade-in">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#E53E3E]">
              <FiTruck className="text-xl" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-gray-900">
                  Track Shipment #{orderId}
                </h3>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase border ${getOrderStatusBadgeClass(
                    status
                  )}`}
                >
                  {status}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Placed on {new Date(order.createdAt || Date.now()).toLocaleDateString("en-US", {
                  dateStyle: "medium",
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition"
            aria-label="Close tracking modal"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Timeline Component */}
        <div className="py-4">
          <OrderTimeline order={order} />
        </div>

        {/* Items in this shipment */}
        <div className="mt-4 rounded-xl border border-gray-100 bg-gray-50/75 p-4">
          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-600">
            <FiPackage className="text-sm" />
            Shipment Contents ({(order.items || []).length} items)
          </h4>
          <div className="mt-3 divide-y divide-gray-100 max-h-48 overflow-y-auto">
            {(order.items || []).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-2 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-9 w-9 rounded-md object-cover border border-gray-200 shrink-0"
                    />
                  )}
                  <div className="truncate">
                    <p className="truncate font-semibold text-gray-900">{item.title}</p>
                    <p className="text-[11px] text-gray-400">
                      Qty: {item.quantity} &bull; Size: {item.selectedSize || "Default"}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-gray-800 shrink-0 ml-2">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex justify-between border-t border-gray-200/80 pt-2 text-xs font-bold text-gray-900">
            <span>Total Order Amount:</span>
            <span className="text-[#E53E3E]">{formatPrice(getOrderTotal(order))}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-900 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-800 transition"
          >
            Close Tracker
          </button>
        </div>
      </div>
    </div>
  );
};
