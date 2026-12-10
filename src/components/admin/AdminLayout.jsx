import React, { useState, useMemo } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiShoppingBag,
  FiBox,
  FiLayers,
  FiTag,
  FiUsers,
  FiSliders,
  FiMessageSquare,
  FiLogOut,
  FiArrowLeft,
  FiMenu,
  FiX,
  FiHome,
} from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";
import { useCatalog } from "../../hooks/useCatalog";
import { getProductStock } from "../../utils/productHelpers";
import logo from "../../assets/logo.png";

const navItems = [
  { to: "/admin", end: true, label: "Overview", icon: FiGrid },
  { to: "/admin/orders", label: "Orders", icon: FiShoppingBag },
  { to: "/admin/products", label: "Products", icon: FiBox },
  { to: "/admin/inventory", label: "Inventory & Restock", icon: FiLayers, hasAlert: true },
  { to: "/admin/coupons", label: "Coupons & Discounts", icon: FiTag },
  { to: "/admin/customers", label: "Customers", icon: FiUsers },
  { to: "/admin/banners", label: "Banners & Notices", icon: FiSliders },
  { to: "/admin/reviews", label: "Customer Reviews", icon: FiMessageSquare },
];

export const AdminLayout = () => {
  const { user, logout } = useAuth();
  const { products } = useCatalog();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const lowStockCount = useMemo(() => {
    return (products || []).filter(
      (p) => getProductStock(p) <= 5
    ).length;
  }, [products]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const closeSidebar = () => setIsMobileMenuOpen(false);
  const activeSectionLabel = navItems.find((item) =>
    item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`)
  )?.label || "Admin Control Center";

  return (
    <div className="flex min-h-screen overflow-x-clip bg-[#FAFAFA] font-sans text-[#1A1A1A]">
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Close navigation"
          onClick={closeSidebar}
          onKeyDown={(e) => e.key === "Escape" && closeSidebar()}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs transition-opacity lg:hidden"
        />
      )}

      {/* Sidebar (Desktop sticky, Mobile drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-[#E5E5E5] bg-white transition-transform duration-300 ease-in-out lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:overflow-hidden lg:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-gray-100 px-6">
          <div className="flex items-center gap-2.5">
            <Link to={'/'}>
              <img src={logo} alt="Roiser" className="h-6 w-auto sm:h-7" />
            </Link>
            <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C53030]">
              Admin
            </span>
          </div>
          <button
            type="button"
            onClick={closeSidebar}
            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 lg:hidden"
            aria-label="Close menu"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Navigation */}
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-4 py-5 lg:overflow-hidden">
          <div className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Store Management
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#C53030] text-white shadow-sm"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="text-base shrink-0" />
                    <span className="truncate">{item.label}</span>
                    {item.hasAlert && lowStockCount > 0 && (
                      <span
                        className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? "bg-white text-[#C53030]"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {lowStockCount}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}

          <div className="mb-2 mt-6 px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Storefront
          </div>
          <Link
            to="/"
            onClick={closeSidebar}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <FiHome className="text-base shrink-0" />
            <span>Store Homepage</span>
          </Link>
          <Link
            to="/shop"
            onClick={closeSidebar}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <FiArrowLeft className="text-base shrink-0" />
            <span>Customer Shop</span>
          </Link>
        </div>

        {/* Footer / Profile */}
        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center justify-between rounded-lg bg-gray-50 p-2.5">
            <div className="min-w-0 pr-2">
              <p className="truncate text-xs font-semibold text-gray-900">{user?.name || "Admin"}</p>
              <p className="truncate text-[11px] text-gray-500">{user?.email || "admin@roiser.com"}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="rounded p-1.5 text-gray-400 hover:bg-gray-200 hover:text-red-600"
            >
              <FiLogOut className="text-base" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        {/* Top Navbar */}
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-[#E5E5E5]/80 bg-[#FAFAFA]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden focus:outline-none"
              aria-label="Open mobile menu"
            >
              <FiMenu className="text-xl" />
            </button>
            <span className="text-xs sm:text-sm font-medium text-gray-600">
              {activeSectionLabel}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/shop"
              className="rounded-md border border-gray-200 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Live Store
            </Link>
          </div>
        </header>

        <nav
          aria-label="Dashboard sections"
          className="sticky top-16 z-30 -mb-px flex gap-1 overflow-x-auto border-b border-[#E5E5E5]/80 bg-[#FAFAFA]/95 px-3 py-2 backdrop-blur-md lg:hidden"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-[#1A1A1A] text-white"
                      : "text-[#595D62] hover:bg-white hover:text-[#1A1A1A]"
                  }`
                }
              >
                <Icon aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Page Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
