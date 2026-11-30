import React, { useState, useEffect } from "react";
import { FiEye, FiCheck, FiTruck, FiXCircle, FiClock, FiDownload } from "react-icons/fi";
import { storage } from "../../utils/storage";
import { useCurrency } from "../../hooks/useCurrency";
import { exportToCSV } from "../../utils/csvHelper";

const ORDERS_KEY = "roiser_orders";

export const AdminOrders = () => {
  const [orders, setOrders] = useState(() => storage.get(ORDERS_KEY, []));
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const { formatPrice } = useCurrency();

  useEffect(() => {
    storage.set(ORDERS_KEY, orders);
  }, [orders]);

  const handleUpdateStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
    );
    if (selectedOrder?.id === orderId) {
      setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (statusFilter === "all") return true;
    return (order.status || "Pending").toLowerCase() === statusFilter.toLowerCase();
  });

  const handleExportCSV = () => {
    if (!orders.length) {
      alert("No orders available to export.");
      return;
    }

    const exportRows = orders.map((ord) => ({
      OrderID: ord.id,
      Date: ord.createdAt ? new Date(ord.createdAt).toISOString() : "",
      CustomerName: ord.customer?.firstName
        ? `${ord.customer.firstName} ${ord.customer.lastName || ""}`
        : ord.userEmail || "Customer",
      CustomerEmail: ord.customer?.email || ord.userEmail || "",
      Phone: ord.customer?.phone || "",
      Address: ord.customer?.address || "",
      City: ord.customer?.city || "",
      TotalAmount: ord.total || 0,
      PaymentMethod: ord.paymentMethod || "COD",
      Status: ord.status || "Pending",
      ItemCount: ord.items?.length || 0,
    }));

    exportToCSV(exportRows, `Roiser_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders Management</h1>
          <p className="text-xs text-gray-500">Track and update customer order fulfillment statuses.</p>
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

      {/* Filter buttons */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {["all", "pending", "processing", "shipped", "delivered"].map((status) => (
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

      {/* Orders Table */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        {filteredOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="pb-3">Order</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Payment</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredOrders.map((order) => {
                  const currentStatus = order.status || "Pending";
                  return (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="py-3.5 font-bold text-gray-900">{order.id}</td>
                      <td className="py-3.5 text-gray-500">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "Recent"}
                      </td>
                      <td className="py-3.5">
                        <p className="font-medium text-gray-900">
                          {order.customer?.firstName
                            ? `${order.customer.firstName} ${order.customer.lastName || ""}`
                            : order.userEmail || "Customer"}
                        </p>
                        <p className="text-[11px] text-gray-400">{order.customer?.phone || "No phone"}</p>
                      </td>
                      <td className="py-3.5">
                        <span className="capitalize text-gray-700">
                          {order.paymentMethod || "COD"}
                        </span>
                      </td>
                      <td className="py-3.5 font-bold text-gray-900">{formatPrice(order.total)}</td>
                      <td className="py-3.5">
                        <select
                          value={currentStatus}
                          onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                          className={`rounded-md border border-gray-200 px-2 py-1 text-xs font-semibold focus:outline-none ${
                            currentStatus === "Delivered"
                              ? "bg-green-50 text-green-700 border-green-200"
                              : currentStatus === "Shipped"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-lg border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                          title="View Details"
                        >
                          <FiEye className="text-sm" />
                        </button>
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
                <h3 className="text-lg font-bold text-gray-900">Order #{selectedOrder.id}</h3>
                <p className="text-xs text-gray-500">
                  Placed on {new Date(selectedOrder.createdAt || Date.now()).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            {/* Customer & Address Details */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg bg-gray-50 p-4 text-xs">
              <div>
                <p className="font-semibold text-gray-700">Customer Details:</p>
                <p className="mt-1 text-gray-900">
                  {selectedOrder.customer?.firstName} {selectedOrder.customer?.lastName}
                </p>
                <p className="text-gray-500">{selectedOrder.customer?.email || selectedOrder.userEmail}</p>
                <p className="text-gray-500">{selectedOrder.customer?.phone}</p>
              </div>
              <div>
                <p className="font-semibold text-gray-700">Shipping Address:</p>
                <p className="mt-1 text-gray-900">{selectedOrder.customer?.address}</p>
                <p className="text-gray-500">
                  {selectedOrder.customer?.city}, {selectedOrder.customer?.state}{" "}
                  {selectedOrder.customer?.zipCode}
                </p>
                <p className="text-gray-500">{selectedOrder.customer?.country}</p>
              </div>
            </div>

            {/* Itemized List */}
            <div className="mt-6">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Order Items</h4>
              <div className="mt-2 divide-y divide-gray-100 border-y border-gray-100">
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-3 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="size-10 overflow-hidden rounded border border-gray-200 bg-gray-100">
                        {item.image && (
                          <img src={item.image} alt={item.title} className="size-full object-cover" />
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
              <div className="flex w-48 justify-between text-gray-500">
                <span>Subtotal:</span>
                <span>{formatPrice(selectedOrder.subtotal || selectedOrder.total)}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex w-48 justify-between text-red-500">
                  <span>Discount:</span>
                  <span>-{formatPrice(selectedOrder.discount)}</span>
                </div>
              )}
              <div className="flex w-48 justify-between text-gray-500">
                <span>Shipping:</span>
                <span>{formatPrice(selectedOrder.shippingFee || 0)}</span>
              </div>
              <div className="flex w-48 justify-between border-t border-gray-200 pt-1 text-sm font-bold text-gray-900">
                <span>Total:</span>
                <span className="text-[#E53E3E]">{formatPrice(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
