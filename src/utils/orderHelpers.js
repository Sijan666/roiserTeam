/**
 * Shared helpers to consistently read order records created by Checkout.jsx
 * as well as legacy/flat order objects.
 */

export const getOrderId = (order) => order?.orderId || order?.id || "N/A";

export const getOrderTotal = (order) =>
  Number(order?.summary?.total ?? order?.total ?? 0);

export const getOrderSubtotal = (order) =>
  Number(order?.summary?.subtotal ?? order?.subtotal ?? getOrderTotal(order));

export const getOrderDiscount = (order) =>
  Number(order?.summary?.discountAmount ?? order?.discount ?? 0);

export const getOrderCouponCode = (order) =>
  order?.summary?.couponCode || order?.couponCode || null;

export const getOrderShippingFee = (order) =>
  Number(order?.summary?.shippingFee ?? order?.shippingFee ?? 0);

export const getOrderShippingMethod = (order) =>
  order?.summary?.shippingMethod || order?.shippingMethod || "standard";

export const getOrderTax = (order) =>
  Number(order?.summary?.tax ?? order?.tax ?? 0);

export const getOrderPaymentMethod = (order) =>
  order?.summary?.paymentMethod || order?.paymentMethod || "cod";

export const getOrderStatus = (order) => order?.status || "Pending";

export const getOrderCustomerName = (order) => {
  const first = order?.customer?.firstName?.trim() || "";
  const last = order?.customer?.lastName?.trim() || "";
  const full = `${first} ${last}`.trim();
  return full || order?.userEmail || "Customer";
};

export const getOrderCustomerEmail = (order) =>
  order?.customer?.email || order?.userEmail || "";

export const ORDER_STATUS_BADGE_CLASSES = {
  Delivered: "bg-green-100 text-green-700 border-green-200",
  Shipped: "bg-blue-100 text-blue-700 border-blue-200",
  Processing: "bg-indigo-100 text-indigo-700 border-indigo-200",
  Cancelled: "bg-red-100 text-red-700 border-red-200",
  Pending: "bg-amber-100 text-amber-700 border-amber-200",
};

export const getOrderStatusBadgeClass = (status) =>
  ORDER_STATUS_BADGE_CLASSES[status] || ORDER_STATUS_BADGE_CLASSES.Pending;

export const getOrderCarrier = (order) =>
  order?.tracking?.carrier || order?.carrier || "";

export const getOrderTrackingNumber = (order) =>
  order?.tracking?.trackingNumber || order?.trackingNumber || "";

export const getOrderTrackingUrl = (order) =>
  order?.tracking?.trackingUrl || order?.trackingUrl || "";

export const getOrderTrackingNotes = (order) =>
  order?.tracking?.adminNotes || order?.adminNotes || "";

export const getOrderShippedDate = (order) =>
  order?.tracking?.shippedAt || (order?.status === "Shipped" || order?.status === "Delivered" ? order?.updatedAt : null);

export const getOrderDeliveredDate = (order) =>
  order?.tracking?.deliveredAt || (order?.status === "Delivered" ? order?.updatedAt : null);

export const CARRIER_PRESETS = [
  { name: "Steadfast Courier", trackUrl: "https://steadfast.com.bd/tracking/" },
  { name: "Pathao Courier", trackUrl: "https://merchant.pathao.com/tracking?consignment_id=" },
  { name: "RedX Delivery", trackUrl: "https://redx.com.bd/track/" },
  { name: "DHL Express", trackUrl: "https://www.dhl.com/en/express/tracking.html?AWB=" },
  { name: "FedEx", trackUrl: "https://www.fedex.com/fedextrack/?trknbr=" },
  { name: "Sundarban Courier", trackUrl: "https://sundarbancourierltd.com/" },
  { name: "E-Courier", trackUrl: "https://ecourier.com.bd/tracking" },
  { name: "In-House Express Rider", trackUrl: "" },
  { name: "Other / International", trackUrl: "" },
];
