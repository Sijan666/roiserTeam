import React, { useState, useEffect, useMemo } from "react";
import { FiEye, FiDownload, FiPrinter, FiSearch, FiTruck } from "react-icons/fi";
import { storage } from "../../utils/storage";
import { useCurrency } from "../../hooks/useCurrency";
import { exportToCSV } from "../../utils/csvHelper";
import { InvoiceModal } from "../../components/admin/InvoiceModal";
import { CourierTrackingModal } from "../../components/admin/CourierTrackingModal";
import { OrderTimeline } from "../../components/common/OrderTimeline";
import {
  getOrderId,
  getOrderTotal,
  getOrderSubtotal,
  getOrderDiscount,
  getOrderCouponCode,
  getOrderShippingFee,
  getOrderTax,
  getOrderPaymentMethod,
  getOrderStatus,
  getOrderCustomerName,
  getOrderCustomerEmail,
  getOrderStatusBadgeClass,
  getOrderCarrier,
  getOrderTrackingNumber,
} from "../../utils/orderHelpers";

const ORDERS_KEY = "roiser_orders";

export const AdminOrders = () => {
  const [orders, setOrders] = useState(() => {
    const saved = storage.get(ORDERS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [printOrder, setPrintOrder] = useState(null);
  const [trackingModalOrder, setTrackingModalOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const { formatPrice } = useCurrency();

  useEffect(() => {
    storage.set(ORDERS_KEY, orders);
  }, [orders]);

  const handleUpdateStatus = (targetOrderId, newStatus) => {
    setOrders((prev) =>
      prev.map((ord) =>
        getOrderId(ord) === targetOrderId ? { ...ord, status: newStatus, updatedAt: new Date().toISOString() } : ord
      )
    );
    if (selectedOrder && getOrderId(selectedOrder) === targetOrderId) {
      setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
    }
    if (printOrder && getOrderId(printOrder) === targetOrderId) {
      setPrintOrder((prev) => ({ ...prev, status: newStatus }));
    }

    // If marked as Shipped and no tracking code yet, prompt tracking modal
    if (newStatus === "Shipped") {
      const targetOrd = orders.find((o) => getOrderId(o) === targetOrderId);
      if (targetOrd && !getOrderTrackingNumber(targetOrd)) {
        setTrackingModalOrder(targetOrd);
      }
    }
  };

  const handleSaveTracking = (targetOrderId, trackingData) => {
    const updatedStatus = trackingData.updateStatus;
    setOrders((prev) =>
      prev.map((ord) => {
        if (getOrderId(ord) !== targetOrderId) return ord;
        return {
          ...ord,
          status: updatedStatus || ord.status,
          tracking: {
            ...(ord.tracking || {}),
            ...trackingData,
          },
          carrier: trackingData.carrier,
          trackingNumber: trackingData.trackingNumber,
          trackingUrl: trackingData.trackingUrl,
          adminNotes: trackingData.adminNotes,
          updatedAt: new Date().toISOString(),
        };
      })
    );

    if (selectedOrder && getOrderId(selectedOrder) === targetOrderId) {
      setSelectedOrder((prev) => ({
        ...prev,
        status: updatedStatus || prev.status,
        tracking: { ...(prev.tracking || {}), ...trackingData },
        carrier: trackingData.carrier,
        trackingNumber: trackingData.trackingNumber,
        trackingUrl: trackingData.trackingUrl,
        adminNotes: trackingData.adminNotes,
      }));
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...orders]
      .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0))
      .filter((order) => {
        const statusMatch =
          statusFilter === "all" ||
          getOrderStatus(order).toLowerCase() === statusFilter.toLowerCase();

        if (!statusMatch) return false;
        if (!q) return true;

        return (
          getOrderId(order).toLowerCase().includes(q) ||
          getOrderCustomerName(order).toLowerCase().includes(q) ||
          getOrderCustomerEmail(order).toLowerCase().includes(q)
        );
      });
  }, [orders, statusFilter, search]);

  const handleExportCSV = () => {
    if (!orders.length) {
      alert("No orders available to export.");
      return;
    }

    const exportRows = orders.map((ord) => ({
      OrderID: getOrderId(ord),
      Date: ord.createdAt ? new Date(ord.createdAt).toISOString() : "",
      CustomerName: getOrderCustomerName(ord),
      CustomerEmail: getOrderCustomerEmail(ord),
      Phone: ord.customer?.phone || "",
      Address: ord.customer?.address || "",
      City: ord.customer?.city || "",
      Subtotal: getOrderSubtotal(ord),
      Discount: getOrderDiscount(ord),
      ShippingFee: getOrderShippingFee(ord),
      Tax: getOrderTax(ord),
      TotalAmount: getOrderTotal(ord),
      PaymentMethod: getOrderPaymentMethod(ord).toUpperCase(),
      Status: getOrderStatus(ord),
      Courier: getOrderCarrier(ord) || "Unassigned",
      TrackingNumber: getOrderTrackingNumber(ord) || "N/A",
      ItemCount: ord.items?.length || 0,
    }));

    exportToCSV(exportRows, `Roiser_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders Management</h1>
          <p className="text-xs text-gray-500">
            Track and update customer order fulfillment statuses.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-xs hover:bg-gray-50 transition"
        >
          <FiDownload className="text-sm text-green-600" />
          <span>Export Orders to CSV</span>
        </button>
      </div>

      {/* Search & Status Filter buttons */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <input
            type="text"
            placeholder="Search by Order ID, name, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#E53E3E]"
          />
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
        </div>

        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {["all", "pending", "processing", "shipped", "delivered", "cancelled"].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-2.5 py-1.5 sm:px-3 sm:py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === status
                  ? "bg-[#E53E3E] text-white"
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        {filteredOrders.length > 0 ? (
          <div className="max-h-[calc(100vh-280px)] overflow-auto overscroll-contain">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 z-10 bg-[#F6F6F6] shadow-[0_1px_0_#E5E5E5]">
                <tr className="border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="sticky left-0 z-20 bg-[#F6F6F6] pb-3">Order</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Payment</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Status</th>
                  <th className="sticky right-0 z-20 bg-[#F6F6F6] pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredOrders.map((order) => {
                  const orderId = getOrderId(order);
                  const currentStatus = getOrderStatus(order);
                  const total = getOrderTotal(order);
                  const paymentMethod = getOrderPaymentMethod(order);
                  const carrier = getOrderCarrier(order);
                  const trackingNumber = getOrderTrackingNumber(order);

                  return (
                    <tr key={orderId} className="hover:bg-gray-50">
                      <td className="sticky left-0 z-[1] bg-white py-3.5">
                        <span className="font-bold text-gray-900">{orderId}</span>
                        {trackingNumber ? (
                          <div className="mt-0.5">
                            <span
                              onClick={() => setTrackingModalOrder(order)}
                              title={`Courier: ${carrier || "Express"} | Click to edit`}
                              className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 font-mono hover:bg-blue-100 cursor-pointer border border-blue-100"
                            >
                              <FiTruck className="text-[10px] shrink-0" />
                              <span className="truncate max-w-[120px]">{carrier ? `${carrier}: ` : ""}{trackingNumber}</span>
                            </span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setTrackingModalOrder(order)}
                            className="mt-0.5 block text-[10px] font-medium text-blue-600 hover:underline"
                          >
                            + Add Tracking
                          </button>
                        )}
                      </td>
                      <td className="py-3.5 text-gray-500">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString()
                          : "Recent"}
                      </td>
                      <td className="py-3.5">
                        <p className="font-medium text-gray-900">{getOrderCustomerName(order)}</p>
                        <p className="text-[11px] text-gray-400">
                          {order.customer?.phone || getOrderCustomerEmail(order) || "No contact"}
                        </p>
                      </td>
                      <td className="py-3.5">
                        <span className="uppercase text-gray-700 font-medium">{paymentMethod}</span>
                      </td>
                      <td className="py-3.5 font-bold text-gray-900">{formatPrice(total)}</td>
                      <td className="py-3.5">
                        <select
                          value={currentStatus}
                          onChange={(e) => handleUpdateStatus(orderId, e.target.value)}
                          className={`rounded-md border px-2 py-1 text-xs font-semibold focus:outline-none ${getOrderStatusBadgeClass(currentStatus)}`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="sticky right-0 z-[1] bg-white py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setTrackingModalOrder(order)}
                            className={`rounded-lg border p-1.5 transition ${
                              trackingNumber
                                ? "border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100"
                                : "border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-blue-600"
                            }`}
                            title={
                              trackingNumber
                                ? `Courier: ${carrier || "Express"} (${trackingNumber})`
                                : "Assign Courier Tracking"
                            }
                          >
                            <FiTruck className="text-sm" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrintOrder(order)}
                            className="rounded-lg border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-100 hover:text-[#E53E3E]"
                            title="Print Invoice / Packing Slip"
                          >
                            <FiPrinter className="text-sm" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="rounded-lg border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                            title="View Details"
                          >
                            <FiEye className="text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-gray-500">
            <p className="text-sm">No orders matching filter.</p>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Order #{getOrderId(selectedOrder)}
                </h3>
                <p className="text-xs text-gray-500">
                  Placed on {new Date(selectedOrder.createdAt || Date.now()).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const ord = selectedOrder;
                    setSelectedOrder(null);
                    setPrintOrder(ord);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                >
                  <FiPrinter className="text-sm text-[#E53E3E]" />
                  <span>Print Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Customer & Address Details */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg bg-gray-50 p-4 text-xs">
              <div>
                <p className="font-semibold text-gray-700">Customer Details:</p>
                <p className="mt-1 text-gray-900">{getOrderCustomerName(selectedOrder)}</p>
                <p className="text-gray-500">{getOrderCustomerEmail(selectedOrder)}</p>
                <p className="text-gray-500">{selectedOrder.customer?.phone}</p>
              </div>
              <div>
                <p className="font-semibold text-gray-700">Shipping Address:</p>
                <p className="mt-1 text-gray-900">{selectedOrder.customer?.address}</p>
                <p className="text-gray-500">
                  {[
                    selectedOrder.customer?.city,
                    selectedOrder.customer?.state,
                    selectedOrder.customer?.zipCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p className="text-gray-500">{selectedOrder.customer?.country}</p>
              </div>
            </div>

            {/* Courier & Tracking Section */}
            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
              <div className="flex items-center justify-between pb-3 border-b border-blue-100">
                <div className="flex items-center gap-2">
                  <FiTruck className="text-base text-blue-600" />
                  <span className="text-xs font-bold text-gray-900">Shipment &amp; Courier Tracking</span>
                </div>
                <button
                  type="button"
                  onClick={() => setTrackingModalOrder(selectedOrder)}
                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 transition cursor-pointer"
                >
                  {getOrderTrackingNumber(selectedOrder) ? "Update Tracking" : "+ Assign Courier"}
                </button>
              </div>
              <div className="mt-3">
                <OrderTimeline order={selectedOrder} compact={true} />
              </div>
            </div>

            {/* Itemized List */}
            <div className="mt-6">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Order Items
              </h4>
              <div className="mt-2 divide-y divide-gray-100 border-y border-gray-100">
                {(selectedOrder.items || []).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-3 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="size-10 overflow-hidden rounded border border-gray-200 bg-gray-100">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="size-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{item.title}</p>
                        <p className="text-gray-400">
                          Qty: {item.quantity} | Size: {item.selectedSize || "Default"}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-gray-900">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total breakdown */}
            <div className="mt-4 flex flex-col items-end gap-1 text-xs">
              <div className="flex w-52 justify-between text-gray-500">
                <span>Subtotal:</span>
                <span>{formatPrice(getOrderSubtotal(selectedOrder))}</span>
              </div>
              {getOrderDiscount(selectedOrder) > 0 && (
                <div className="flex w-52 justify-between text-red-500">
                  <span>
                    Discount
                    {getOrderCouponCode(selectedOrder)
                      ? ` (${getOrderCouponCode(selectedOrder)})`
                      : ""}
                    :
                  </span>
                  <span>-{formatPrice(getOrderDiscount(selectedOrder))}</span>
                </div>
              )}
              <div className="flex w-52 justify-between text-gray-500">
                <span>Shipping:</span>
                <span>
                  {getOrderShippingFee(selectedOrder) > 0
                    ? formatPrice(getOrderShippingFee(selectedOrder))
                    : "FREE"}
                </span>
              </div>
              {getOrderTax(selectedOrder) > 0 && (
                <div className="flex w-52 justify-between text-gray-500">
                  <span>Tax:</span>
                  <span>{formatPrice(getOrderTax(selectedOrder))}</span>
                </div>
              )}
              <div className="flex w-52 justify-between border-t border-gray-200 pt-1 text-sm font-bold text-gray-900">
                <span>Total:</span>
                <span className="text-[#E53E3E]">
                  {formatPrice(getOrderTotal(selectedOrder))}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Invoice Modal */}
      {printOrder && <InvoiceModal order={printOrder} onClose={() => setPrintOrder(null)} />}

      {/* Courier Tracking Modal */}
      {trackingModalOrder && (
        <CourierTrackingModal
          order={trackingModalOrder}
          onSave={handleSaveTracking}
          onClose={() => setTrackingModalOrder(null)}
        />
      )}
    </div>
  );
};
