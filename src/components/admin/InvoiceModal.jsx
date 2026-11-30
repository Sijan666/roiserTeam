import React, { useEffect } from "react";
import { FiPrinter, FiX } from "react-icons/fi";
import logo from "../../assets/logo.png";
import { useCurrency } from "../../hooks/useCurrency";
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
} from "../../utils/orderHelpers";

export const InvoiceModal = ({ order, onClose }) => {
  const { formatPrice } = useCurrency();

  useEffect(() => {
    if (!order) return undefined;
    document.body.classList.add("printing-admin-invoice");
    return () => {
      document.body.classList.remove("printing-admin-invoice");
    };
  }, [order]);

  if (!order) return null;

  const orderId = getOrderId(order);
  const subtotal = getOrderSubtotal(order);
  const discount = getOrderDiscount(order);
  const couponCode = getOrderCouponCode(order);
  const shippingFee = getOrderShippingFee(order);
  const tax = getOrderTax(order);
  const total = getOrderTotal(order);
  const paymentMethod = getOrderPaymentMethod(order);
  const status = getOrderStatus(order);
  const customerName = getOrderCustomerName(order);
  const customerEmail = getOrderCustomerEmail(order);

  const handlePrint = () => {
    document.body.classList.add("printing-admin-invoice");
    window.print();
  };

  const orderDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : new Date().toLocaleDateString();

  return (
    <div
      id="printable-invoice-wrapper"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 sm:p-4 backdrop-blur-xs overflow-y-auto"
    >
      {/* Modal Dialog Container */}
      <div
        id="printable-invoice-dialog"
        className="relative my-6 w-full max-w-3xl rounded-xl bg-white shadow-2xl overflow-hidden text-gray-900"
      >
        {/* Top Control Bar (Hidden when printing) */}
        <div className="print:hidden flex items-center justify-between border-b border-gray-200 bg-gray-50 px-6 py-3.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-700">
              Invoice Preview • Order #{orderId}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E53E3E] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#C93232] transition cursor-pointer"
            >
              <FiPrinter className="text-sm" />
              <span>Print Invoice / Slip</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-gray-400 hover:bg-gray-200 hover:text-gray-700 transition"
              title="Close"
            >
              <FiX className="text-base" />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div
          id="printable-invoice"
          className="p-6 sm:p-12 text-xs leading-relaxed bg-white print:p-0 print:m-0 print:w-full"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-200 pb-6">
            <div>
              <img src={logo} alt="Roiser" className="h-8 w-auto mb-2" />
              <p className="font-semibold text-gray-800">Roiser Fashion Store Inc.</p>
              <p className="text-gray-500">Dhaka, Bangladesh</p>
              <p className="text-gray-500">Email: support@roiser.com | Tel: +258 2159-2159</p>
            </div>
            <div className="sm:text-right">
              <span className="inline-block rounded bg-red-50 border border-red-200 px-3 py-1 font-mono text-sm font-bold text-[#E53E3E] uppercase tracking-wider">
                PACKING SLIP
              </span>
              <p className="mt-2 text-base font-bold text-gray-900">INVOICE #{orderId}</p>
              <p className="text-gray-500 mt-0.5">{orderDate}</p>
              <div className="mt-1.5 flex sm:justify-end items-center gap-2">
                <span className="font-semibold text-gray-700">
                  Payment: <span className="uppercase text-gray-900">{paymentMethod}</span>
                </span>
                <span
                  className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${getOrderStatusBadgeClass(status)}`}
                >
                  {status}
                </span>
              </div>
            </div>
          </div>

          {/* Customer / Shipping Addresses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 py-6 border-b border-gray-100">
            <div>
              <p className="font-bold uppercase tracking-wider text-gray-400 text-[10px] mb-1">
                BILL TO:
              </p>
              <p className="font-semibold text-gray-900 text-sm">{customerName}</p>
              <p className="text-gray-600 mt-0.5">{customerEmail}</p>
              <p className="text-gray-600">{order.customer?.phone || "No phone provided"}</p>
            </div>

            <div>
              <p className="font-bold uppercase tracking-wider text-gray-400 text-[10px] mb-1">
                SHIP TO (DELIVERY ADDRESS):
              </p>
              <p className="font-semibold text-gray-900 text-sm">{customerName}</p>
              <p className="text-gray-600 mt-0.5">{order.customer?.address || "N/A"}</p>
              <p className="text-gray-600">
                {[order.customer?.city, order.customer?.state, order.customer?.zipCode]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p className="text-gray-600 font-medium">{order.customer?.country || "Bangladesh"}</p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="py-6 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b-2 border-gray-200 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  <th className="pb-3 w-12 text-center">#</th>
                  <th className="pb-3">Item Description</th>
                  <th className="pb-3">Variant / Size</th>
                  <th className="pb-3 text-center">Qty</th>
                  <th className="pb-3 text-right">Price</th>
                  <th className="pb-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(order.items || []).map((item, idx) => (
                  <tr key={idx} className="border-b border-gray-50">
                    <td className="py-3 text-center text-gray-400 font-medium">{idx + 1}</td>
                    <td className="py-3 font-semibold text-gray-900">{item.title}</td>
                    <td className="py-3 text-gray-500">
                      {item.selectedSize ? `Size: ${item.selectedSize}` : "Default"}
                      {item.selectedColor ? ` • ${item.selectedColor}` : ""}
                    </td>
                    <td className="py-3 text-center font-bold text-gray-900">{item.quantity}</td>
                    <td className="py-3 text-right text-gray-700">{formatPrice(item.price)}</td>
                    <td className="py-3 text-right font-bold text-gray-900">
                      {formatPrice(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Financial Calculation */}
          <div className="flex justify-end pt-4 border-t border-gray-200">
            <div className="w-64 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal:</span>
                <span className="font-semibold text-gray-900">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-red-600 font-medium">
                  <span>Promo Discount{couponCode ? ` (${couponCode})` : ""}:</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Shipping Fee:</span>
                <span className="font-semibold text-gray-900">
                  {shippingFee > 0 ? formatPrice(shippingFee) : "FREE"}
                </span>
              </div>
              {tax > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Estimated Tax:</span>
                  <span className="font-semibold text-gray-900">{formatPrice(tax)}</span>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-gray-900 pt-2 text-sm font-bold text-gray-900">
                <span>Total Amount:</span>
                <span className="text-[#E53E3E]">{formatPrice(total)}</span>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="mt-10 rounded-lg bg-gray-50 p-4 border border-gray-100 text-[11px] text-gray-500 text-center">
            <p className="font-semibold text-gray-700">Thank you for shopping with Roiser!</p>
            <p className="mt-0.5">
              For any return inquiries, please contact support@roiser.com within 30 days of delivery.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
