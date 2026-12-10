import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Transition } from "@headlessui/react";
import { FaRegHeart } from "react-icons/fa";
import {
  FiArrowRight,
  FiPhone,
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiX,
} from "react-icons/fi";
import { SearchDropdown } from "./SearchDropdown";
import logo from "../../assets/logo.png";

const MobileNavigationDrawer = ({
  open,
  onClose,
  pathname,
  activeCategory,
  navLinks,
  isActiveLink,
  searchQuery,
  setSearchQuery,
  submitSearch,
  suggestions,
  totalMatches,
  catalogLoading,
  showSearchDropdown,
  setShowSearchDropdown,
  onSuggestionSelect,
  currency,
  setCurrency,
  currencies,
  isAuthenticated,
  user,
  isAdmin,
  logout,
  navigate,
  openCart,
  wishlistCount,
  cartCount,
  promoText,
}) => {
  const drawerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab" && drawerRef.current) {
        const items = drawerRef.current.querySelectorAll(
          "a[href], button:not([disabled]), input, select"
        );
        const first = items[0];
        const last = items[items.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const utilityClass = [
    "flex min-h-11 min-w-0 items-center justify-between gap-2",
    "rounded-xl border border-[#E5E5E5] bg-white px-3 py-2",
    "text-xs font-semibold text-[#1A1A1A] transition-colors",
    "hover:border-[#E53E3E] hover:text-[#C53030]",
  ].join(" ");
  const authActionClass = [
    "flex h-11 min-h-11 w-full items-center justify-center rounded-full border",
    "px-3 py-0 text-xs font-semibold leading-none tracking-normal",
    "transition-colors focus-visible:outline-none focus-visible:ring-2",
    "focus-visible:ring-[#E53E3E] focus-visible:ring-offset-2",
  ].join(" ");
  const primaryLinks = [...navLinks.slice(0, 2), ...navLinks.slice(5)];

  return (
    <Transition show={open} as={React.Fragment}>
      <div id="mobile-navigation" className="fixed inset-0 z-50 lg:hidden">
        <Transition.Child
          as={React.Fragment}
          enter="transition-opacity duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="transition-opacity duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
          />
        </Transition.Child>

        <Transition.Child
          as={React.Fragment}
          enter="transition-transform duration-300 ease-out motion-reduce:transition-none"
          enterFrom="translate-x-full"
          enterTo="translate-x-0"
          leave="transition-transform duration-200 ease-in motion-reduce:transition-none"
          leaveFrom="translate-x-0"
          leaveTo="translate-x-full"
        >
          <aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Roiser navigation"
            className="absolute inset-y-0 right-0 flex h-full w-full max-w-90 flex-col justify-between bg-white shadow-[0_24px_60px_rgba(0,0,0,0.18)]"
          >
            <div className="flex min-h-0 flex-1 flex-col">
              <header className="shrink-0 border-b border-[#E5E5E5] px-5 pb-4 pt-[calc(1rem+env(safe-area-inset-top))]">
                <div className="flex items-center justify-between gap-3">
                  <Link
                    to="/"
                    onClick={onClose}
                    className="flex min-w-0 items-center"
                  >
                    <img
                      src={logo}
                      alt="Roiser"
                      className="h-8 w-auto object-contain"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close menu"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F6F6F6] text-[#1A1A1A] transition-colors hover:bg-[#1A1A1A] hover:text-white"
                  >
                    <FiX />
                  </button>
                </div>

                <div className="relative mt-4">
                  <form
                    onSubmit={submitSearch}
                    role="search"
                    className="flex items-center gap-2 rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-1.5 focus-within:border-[#E53E3E]"
                  >
                    <label htmlFor="mobile-product-search" className="sr-only">
                      Search products
                    </label>
                    <FiSearch
                      aria-hidden="true"
                      className="ml-2 shrink-0 text-[#595D62]"
                    />
                    <input
                      id="mobile-product-search"
                      type="search"
                      autoComplete="off"
                      placeholder="Search products, brands..."
                      value={searchQuery}
                      onFocus={() => setShowSearchDropdown(true)}
                      onChange={(event) => {
                        setSearchQuery(event.target.value);
                        setShowSearchDropdown(true);
                      }}
                      className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-[#1A1A1A] outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Search"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#C53030] text-white transition-colors hover:bg-[#C93232]"
                    >
                      <FiArrowRight />
                    </button>
                  </form>

                  {showSearchDropdown && (
                    <SearchDropdown
                      results={suggestions}
                      query={searchQuery}
                      totalResultsCount={totalMatches}
                      isLoading={catalogLoading}
                      onSelect={onSuggestionSelect}
                      onViewAll={submitSearch}
                    />
                  )}
                </div>
              </header>

              <div className="flex-1 space-y-6 overflow-y-auto px-5 py-4">
                <section>
                  <p className="mb-2 font-[Geist_Mono] text-[10px] uppercase tracking-[0.18em] text-[#595D62]">
                    Discover Roiser
                  </p>
                  <nav aria-label="Mobile navigation" className="space-y-1">
                    {primaryLinks.map((link) => {
                      const active = isActiveLink(
                        link,
                        pathname,
                        activeCategory
                      );
                      const label = {
                        HOME: "Home",
                        SHOP: "Shop",
                        ABOUT: "About",
                        CONTACT: "Contact",
                      }[link.label];

                      return (
                        <Link
                          key={link.label}
                          to={link.path}
                          onClick={onClose}
                          aria-current={active ? "page" : undefined}
                          className={`flex min-h-11 items-center justify-between rounded-xl px-3 text-sm font-semibold transition-colors ${
                            active
                              ? "bg-red-50 text-[#C53030]"
                              : "text-[#1A1A1A] hover:bg-[#F6F6F6]"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            {active && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[#C53030]" />
                            )}
                            {label}
                          </span>
                        </Link>
                      );
                    })}
                  </nav>

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {navLinks
                      .filter((link) => link.category)
                      .map((link) => (
                        <Link
                          key={link.category}
                          to={link.path}
                          onClick={onClose}
                          className={`rounded-xl border px-2 py-2.5 text-center text-[11px] font-semibold transition-colors ${
                            activeCategory === link.category
                              ? "border-[#E53E3E] bg-red-50 text-[#C53030]"
                              : "border-[#E5E5E5] text-[#1A1A1A] hover:border-[#E53E3E]"
                          }`}
                        >
                          {link.label}
                        </Link>
                      ))}
                  </div>
                </section>

                <section>
                  <p className="mb-2 font-[Geist_Mono] text-[10px] uppercase tracking-[0.18em] text-[#595D62]">
                    {isAuthenticated ? "Your account" : "Member access"}
                  </p>

                  {isAuthenticated ? (
                    <div className="mb-3 rounded-2xl bg-[#F6F6F6] p-3">
                      <p className="truncate text-sm font-semibold text-[#1A1A1A]">
                        {user?.name}
                      </p>
                      <p className="truncate text-xs text-[#595D62]">
                        {user?.email}
                      </p>
                    </div>
                  ) : (
                    <div className="mb-3 grid grid-cols-2 gap-2">
                      <Link
                        to="/login"
                        onClick={onClose}
                        className={`${authActionClass} border-[#1A1A1A] bg-[#1A1A1A] text-white hover:border-[#E53E3E] hover:bg-[#C53030]`}
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/signup"
                        onClick={onClose}
                        className={`${authActionClass} border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-[#F6F6F6] hover:text-[#C53030]`}
                      >
                        Create Account
                      </Link>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    {isAuthenticated && (
                      <Link
                        to="/account"
                        onClick={onClose}
                        className={utilityClass}
                      >
                        <span className="flex items-center gap-2">
                          <FiUser /> My Account
                        </span>
                      </Link>
                    )}

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={onClose}
                        className={utilityClass}
                      >
                        <span>Admin Dashboard</span>
                      </Link>
                    )}

                    <Link
                      to="/account"
                      onClick={onClose}
                      className={utilityClass}
                    >
                      <span>Track Orders</span>
                    </Link>

                    <Link
                      to="/wishlist"
                      onClick={onClose}
                      className={utilityClass}
                    >
                      <span className="flex items-center gap-2">
                        <FaRegHeart /> Wishlist
                      </span>
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] text-[#C53030]">
                        {wishlistCount}
                      </span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        openCart();
                      }}
                      className={utilityClass}
                    >
                      <span className="flex items-center gap-2">
                        <FiShoppingBag /> Cart
                      </span>
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] text-[#C53030]">
                        {cartCount}
                      </span>
                    </button>

                    <Link
                      to="/checkout"
                      onClick={onClose}
                      className={utilityClass}
                    >
                      <span>Checkout</span>
                    </Link>
                  </div>
                </section>

                <section>
                  <p className="mb-2 font-[Geist_Mono] text-[10px] uppercase tracking-[0.18em] text-[#595D62]">
                    Preferences &amp; support
                  </p>
                  <label
                    htmlFor="mobile-currency"
                    className="mb-2 block text-xs font-semibold text-[#1A1A1A]"
                  >
                    Currency
                  </label>
                  <select
                    id="mobile-currency"
                    value={currency}
                    onChange={(event) => setCurrency(event.target.value)}
                    className="min-h-11 w-full rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] px-3 text-sm font-medium text-[#1A1A1A] outline-none focus:border-[#E53E3E]"
                  >
                    {currencies.map((curr) => (
                      <option key={curr.code} value={curr.code}>
                        {curr.code} · {curr.name}
                      </option>
                    ))}
                  </select>

                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Link
                      to="/contact"
                      onClick={onClose}
                      className={utilityClass}
                    >
                      <span>Store Location</span>
                    </Link>
                    <Link to="/faq" onClick={onClose} className={utilityClass}>
                      <span>Help &amp; FAQs</span>
                    </Link>
                    <a href="tel:+25821592159" className={utilityClass}>
                      <span>Call 24/7</span>
                      <FiPhone />
                    </a>
                    <Link to="/shop" onClick={onClose} className={utilityClass}>
                      <span className="truncate">
                        {promoText || "Shop the sale"}
                      </span>
                    </Link>
                  </div>

                  <p className="mt-3 text-[11px] leading-5 text-[#595D62]">
                    Support hours: Mon–Fri 8am–6pm · Sat 9am–5pm
                  </p>
                </section>
              </div>
            </div>

            <footer className="shrink-0 border-t border-[#E5E5E5] px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    onClose();
                    navigate("/");
                  }}
                  className="min-h-11 w-full rounded-xl border border-[#E5E5E5] text-sm font-semibold text-[#1A1A1A] transition-colors hover:border-[#E53E3E] hover:text-[#C53030]"
                >
                  Sign Out
                </button>
              ) : (
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-[#595D62]">
                    Questions? We’re here to help.
                  </span>
                  <a
                    href="mailto:concierge@roiser-fashion.com"
                    className="font-semibold text-[#C53030]"
                  >
                    Contact support
                  </a>
                </div>
              )}
            </footer>
          </aside>
        </Transition.Child>
      </div>
    </Transition>
  );
};

export default MobileNavigationDrawer;
