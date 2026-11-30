import React, { useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Container from "../components/common/Container";
import Button from "../components/common/Button";
import { useCurrency } from "../hooks/useCurrency";
import { storage } from "../utils/storage";
import { useAuth } from "../hooks/useAuth";
import {
  getOrderId,
  getOrderTotal,
  getOrderSubtotal,
  getOrderDiscount,
  getOrderCouponCode,
  getOrderShippingFee,
  getOrderShippingMethod,
  getOrderTax,
  getOrderPaymentMethod,
  getOrderStatus,
  getOrderCustomerName,
  getOrderCustomerEmail,
} from "../utils/orderHelpers";
import logo from "../assets/logo.png";
import { FiCheckCircle, FiPrinter, FiAlertCircle } from "react-icons/fi";
import { OrderTimeline } from "../components/common/OrderTimeline";

const OrderSuccess = () => {
  const { orderId } = useParams();
  const { user, isAdmin } = useAuth();
  const { formatPrice: formatCurrency } = useCurrency();

  // Retrieve matching order from localStorage and verify ownership
  const order = useMemo(() => {
    if (!orderId) return null;
    const orders = storage.get("roiser_orders", []);
    if (!Array.isArray(orders)) return null;
    const found = orders.find((o) => getOrderId(o) === orderId);
    if (!found) return null;

    // Allow order owner or admin to view receipt
    if (user && !isAdmin && found.userEmail && found.userEmail !== user.email) {
      return null;
    }

    return found;
  }, [orderId, user, isAdmin]);

  useEffect(() => {
    const onBeforePrint = () => document.body.classList.add("printing-receipt");
    const onAfterPrint = () => document.body.classList.remove("printing-receipt");
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
      document.body.classList.remove("printing-receipt");
    };
  }, []);

  const handlePrint = () => {
    document.body.classList.add("printing-receipt");
    window.print();
    setTimeout(() => {
      document.body.classList.remove("printing-receipt");
    }, 500);
  };

  if (!order) {
    return (
      <>
        <Helmet>
          <title>Order Not Found | Roiser</title>
        </Helmet>
        <Container className="py-20 text-center max-w-lg">
          <div className="w-20 h-20 bg-red-50 text-[#E53E3E] rounded-full flex items-center justify-center mx-auto mb-6">
            <FiAlertCircle className="text-4xl" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] font-Jost mb-3">
            Order Not Found
          </h1>
          <p className="text-xs sm:text-sm text-[#74787C] mb-8 leading-relaxed">
            We couldn't find an order matching reference <strong>#{orderId}</strong>. It may have been cleared from local history or placed under a different account.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/shop">
              <Button variant="primary">Continue Shopping</Button>
            </Link>
          </div>
        </Container>
      </>
    );
  }

  const resolvedOrderId = getOrderId(order);
  const resolvedSubtotal = getOrderSubtotal(order);
  const resolvedDiscount = getOrderDiscount(order);
  const resolvedCouponCode = getOrderCouponCode(order);
  const resolvedShippingFee = getOrderShippingFee(order);
  const resolvedShippingMethod = getOrderShippingMethod(order);
  const resolvedTax = getOrderTax(order);
  const resolvedTotal = getOrderTotal(order);
  const resolvedPayment = getOrderPaymentMethod(order);
  const resolvedStatus = getOrderStatus(order);
  const customerName = getOrderCustomerName(order);
  const customerEmail = getOrderCustomerEmail(order);

  return (
    <>
      <Helmet>
        <title>{`Order #${resolvedOrderId} Confirmed | Roiser`}</title>
      </Helmet>

      <Container className="py-12 md:py-20 max-w-3xl">
        {/* Success Card */}
        <div
          id="printable-receipt"
          className="bg-white border border-gray-200 rounded-lg p-6 sm:p-10 shadow-xs text-center print:border-0 print:shadow-none print:p-0"
        >
          {/* Print-only Brand Header */}
          <div className="hidden print:flex items-center justify-between border-b border-gray-200 pb-4 mb-6 text-left">
            <div>
              <img src={logo} alt="Roiser" className="h-8 w-auto mb-1" />
              <p className="text-xs text-gray-500">Roiser Fashion Store &bull; support@roiser.com</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-[#1A1A1A]">OFFICIAL RECEIPT</p>
              <p className="text-xs text-gray-500">Order #{resolvedOrderId}</p>
            </div>
          </div>

          <div className="print:hidden w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiCheckCircle className="text-4xl" />
          </div>

          <span className="print:hidden text-xs font-bold text-emerald-700 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">
            Payment &amp; Order Confirmed
          </span>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] font-Jost mt-4 mb-2 print:mt-0">
            Thank You for Your Order!
          </h1>
          <p className="text-xs sm:text-sm text-[#74787C] max-w-md mx-auto mb-8 print:mb-6">
            Your order <strong>#{resolvedOrderId}</strong> has been registered ({resolvedStatus}). A confirmation email has been sent to <strong>{customerEmail}</strong>.
          </p>

          {/* Live Order Tracking Timeline */}
          <div className="print:hidden mb-8 text-left bg-gray-50/60 border border-gray-200/80 rounded-xl p-5 shadow-2xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              Live Shipment Tracking
            </h3>
            <OrderTimeline order={order} />
          </div>

          {/* Receipt Breakdown Box */}
          <div className="bg-[#F8F9FA] rounded-md p-6 text-left border border-gray-200 text-xs sm:text-sm mb-8 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between pb-4 border-b border-gray-200 gap-2">
              <div>
                <span className="text-[#74787C] block text-xs">Order Number:</span>
                <strong className="text-[#1A1A1A] font-bold">#{resolvedOrderId}</strong>
              </div>
              <div>
                <span className="text-[#74787C] block text-xs">Date:</span>
                <span className="text-[#1A1A1A]">
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "Today"}
                </span>
              </div>
              <div>
                <span className="text-[#74787C] block text-xs">Status:</span>
                <span className="text-[#1A1A1A] font-semibold">{resolvedStatus}</span>
              </div>
              <div>
                <span className="text-[#74787C] block text-xs">Payment Method:</span>
                <span className="text-[#1A1A1A] uppercase font-semibold">
                  {resolvedPayment}
                </span>
              </div>
            </div>

            {/* Delivery To */}
            <div className="pb-4 border-b border-gray-200">
              <span className="text-[#74787C] block text-xs mb-1">Delivering To:</span>
              <p className="font-semibold text-[#1A1A1A]">{customerName}</p>
              <p className="text-gray-600">
                {[order.customer?.address, order.customer?.city, order.customer?.state, order.customer?.zipCode]
                  .filter(Boolean)
                  .join(", ") || "Address not specified"}
              </p>
              {order.customer?.phone && (
                <p className="text-gray-500 text-xs mt-0.5">Phone: {order.customer.phone}</p>
              )}
            </div>

            {/* Items Purchased */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wide block">
                Purchased Items:
              </span>
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-3">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-10 h-10 object-contain bg-white rounded p-1 border border-gray-200"
                      />
                    )}
                    <span>
                      {item.title} &times; <strong>{item.quantity}</strong> ({item.selectedSize || "Default"})
                    </span>
                  </div>
                  <span className="font-semibold text-[#1A1A1A]">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Financial Totals */}
            <div className="pt-4 border-t border-gray-200 space-y-1.5 text-xs text-[#74787C]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatCurrency(resolvedSubtotal)}</span>
              </div>
              {resolvedDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>
                    Discount {resolvedCouponCode ? `(${resolvedCouponCode})` : ""}:
                  </span>
                  <span>-{formatCurrency(resolvedDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping Fee ({resolvedShippingMethod === "express" ? "Express" : "Standard"}):</span>
                <span>{resolvedShippingFee > 0 ? formatCurrency(resolvedShippingFee) : "FREE"}</span>
              </div>
              {resolvedTax > 0 && (
                <div className="flex justify-between">
                  <span>Taxes:</span>
                  <span>{formatCurrency(resolvedTax)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-[#1A1A1A] pt-2 border-t border-gray-200">
                <span>Total Amount Paid:</span>
                <span className="text-[#E53E3E] text-base">
                  {formatCurrency(resolvedTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="print:hidden flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link to="/shop">
              <Button variant="primary" size="md" className="w-full sm:w-auto">
                Continue Shopping
              </Button>
            </Link>
            <Button
              onClick={handlePrint}
              variant="outlineDark"
              size="md"
              className="w-full sm:w-auto flex items-center gap-2"
            >
              <FiPrinter /> Print / Save Receipt PDF
            </Button>
          </div>
        </div>
      </Container>
    </>
  );
};

export default OrderSuccess;
