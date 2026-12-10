import React, { useState, useMemo } from "react";
import {
  FiUsers,
  FiShoppingBag,
  FiDollarSign,
  FiSearch,
  FiEye,
  FiUserCheck,
} from "react-icons/fi";
import { storage } from "../../utils/storage";
import { useCurrency } from "../../hooks/useCurrency";
import {
  getOrderId,
  getOrderTotal,
  getOrderStatus,
  getOrderCustomerEmail,
  getOrderCustomerName,
  getOrderStatusBadgeClass,
} from "../../utils/orderHelpers";

export const AdminCustomers = () => {
  const { formatPrice } = useCurrency();
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const accounts = useMemo(() => {
    const saved = storage.get("roiser_accounts", []);
    return Array.isArray(saved) ? saved : [];
  }, []);

  const orders = useMemo(() => {
    const saved = storage.get("roiser_orders", []);
    return Array.isArray(saved) ? saved : [];
  }, []);

  // Compute aggregated customer profiles
  const customerList = useMemo(() => {
    const customerMap = new Map();

    // 1. Process registered accounts
    accounts.forEach((acc) => {
      if (!acc || !acc.email) return;
      const email = acc.email.toLowerCase();
      customerMap.set(email, {
        id: acc.id,
        name: acc.name || "Member",
        email: acc.email,
        joinedDate: acc.joinedDate || new Date().toISOString(),
        isRegistered: true,
        orders: [],
        totalSpent: 0,
      });
    });

    // 2. Process all orders to attach history or add guest purchasers
    orders.forEach((order) => {
      if (!order) return;
      const email = getOrderCustomerEmail(order).toLowerCase();
      if (!email) return;

      if (!customerMap.has(email)) {
        customerMap.set(email, {
          id: "guest-" + email,
          name: getOrderCustomerName(order),
          email,
          joinedDate: order.createdAt || new Date().toISOString(),
          isRegistered: false,
          orders: [],
          totalSpent: 0,
        });
      }

      const cust = customerMap.get(email);
      cust.orders.push(order);
      if (getOrderStatus(order) !== "Cancelled") {
        cust.totalSpent += getOrderTotal(order);
      }
    });

    return Array.from(customerMap.values());
  }, [accounts, orders]);

  // Filtered by search
  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customerList;
    return customerList.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q)
    );
  }, [customerList, search]);

  const totalCustomers = customerList.length;
  const activeBuyers = customerList.filter((c) => c.orders.length > 0).length;
  const topSpender = useMemo(() => {
    if (!customerList.length) return null;
    return [...customerList].sort((a, b) => b.totalSpent - a.totalSpent)[0];
  }, [customerList]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
          <p className="text-xs text-gray-500">
            View registered members, shopper activity, and individual order history.
          </p>
        </div>
      </div>

      {/* Customer Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Total Shoppers
            </span>
            <div className="rounded-lg bg-red-50 p-2 text-[#C53030]">
              <FiUsers className="text-lg" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">{totalCustomers}</p>
          <span className="text-xs text-gray-400">Registered members &amp; buyers</span>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Active Purchasers
            </span>
            <div className="rounded-lg bg-green-50 p-2 text-green-600">
              <FiShoppingBag className="text-lg" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">{activeBuyers}</p>
          <span className="text-xs text-green-600">Customers with ≥ 1 order</span>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Top Customer
            </span>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <FiDollarSign className="text-lg" />
            </div>
          </div>
          <p className="mt-2 truncate text-base font-bold text-gray-900">
            {topSpender && topSpender.totalSpent > 0
              ? `${topSpender.name} (${formatPrice(topSpender.totalSpent)})`
              : "N/A"}
          </p>
          <span className="text-xs text-gray-400">Highest lifetime spend</span>
        </div>
      </div>

      {/* Search & Counter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#E53E3E]"
          />
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
        </div>
        <span className="text-xs text-gray-500">
          Showing {filteredCustomers.length} of {totalCustomers} customers
        </span>
      </div>

      {/* Customers Table */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        {filteredCustomers.length > 0 ? (
          <div className="max-h-[calc(100vh-280px)] overflow-auto overscroll-contain">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 z-10 bg-[#F6F6F6] shadow-[0_1px_0_#E5E5E5]">
                <tr className="border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="sticky left-0 z-20 bg-[#F6F6F6] pb-3">Customer</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Total Orders</th>
                  <th className="pb-3">Lifetime Spend</th>
                  <th className="pb-3">Joined Date</th>
                  <th className="sticky right-0 z-20 bg-[#F6F6F6] pb-3 text-right">Order History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-gray-50">
                    <td className="sticky left-0 z-[1] bg-white py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-full bg-red-50 text-xs font-bold text-[#C53030]">
                          {cust.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{cust.name}</p>
                          <p className="text-[11px] text-gray-400">{cust.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5">
                      {cust.isRegistered ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                          <FiUserCheck className="text-[11px]" />
                          Member
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                          Guest
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 font-bold text-gray-900">
                      {cust.orders.length} order{cust.orders.length !== 1 ? "s" : ""}
                    </td>
                    <td className="py-3.5 font-bold text-[#C53030]">
                      {formatPrice(cust.totalSpent)}
                    </td>
                    <td className="py-3.5 text-gray-400">
                      {cust.joinedDate
                        ? new Date(cust.joinedDate).toLocaleDateString()
                        : "Recent"}
                    </td>
                    <td className="sticky right-0 z-[1] bg-white py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(cust)}
                        className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                      >
                        <FiEye className="text-xs" />
                        <span>View Orders</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-gray-500">
            <p className="text-sm">No customers found.</p>
          </div>
        )}
      </div>

      {/* Customer Order History Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-[#C53030]">
                  {selectedCustomer.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">{selectedCustomer.name}</h3>
                  <p className="text-xs text-gray-500">{selectedCustomer.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3 text-xs">
              <div>
                <span className="text-gray-500">Total Orders Placed:</span>
                <p className="text-base font-bold text-gray-900">
                  {selectedCustomer.orders.length}
                </p>
              </div>
              <div>
                <span className="text-gray-500">Lifetime Spending:</span>
                <p className="text-base font-bold text-[#C53030]">
                  {formatPrice(selectedCustomer.totalSpent)}
                </p>
              </div>
            </div>

            {/* Orders list */}
            <div className="mt-6">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Purchased Orders ({selectedCustomer.orders.length})
              </h4>

              {selectedCustomer.orders.length > 0 ? (
                <div className="mt-2 divide-y divide-gray-100 border-y border-gray-100">
                  {selectedCustomer.orders.map((ord) => {
                    const id = getOrderId(ord);
                    const status = getOrderStatus(ord);
                    const total = getOrderTotal(ord);

                    return (
                      <div key={id} className="py-3 text-xs">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-bold text-gray-900">#{id}</span>
                            <span className="ml-2 text-gray-400">
                              {ord.createdAt
                                ? new Date(ord.createdAt).toLocaleDateString()
                                : "Recent"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-900">{formatPrice(total)}</span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${getOrderStatusBadgeClass(status)}`}
                            >
                              {status}
                            </span>
                          </div>
                        </div>

                        {/* Items Preview */}
                        <div className="mt-2 flex flex-wrap gap-2">
                          {(ord.items || []).map((item, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-1.5 rounded bg-gray-100 px-2 py-1 text-[11px] text-gray-700"
                            >
                              <span className="font-medium truncate max-w-[150px]">
                                {item.title}
                              </span>
                              <span className="text-gray-400">x{item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-gray-400">
                  This user has not placed any orders yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
