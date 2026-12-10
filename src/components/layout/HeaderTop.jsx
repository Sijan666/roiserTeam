import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "../common/Container";
import { IoIosArrowDown } from "react-icons/io";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import { useWishlist } from "../../hooks/useWishlist";
import { useAuth } from "../../hooks/useAuth";
import { useCurrency } from "../../hooks/useCurrency";
import { useBanners } from "../../hooks/useBanners";

const HeaderTop = () => {
  const { wishlistCount } = useWishlist();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { currency, setCurrency, currencies } = useCurrency();
  const { banners } = useBanners();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="bg-[#C53030] py-2 hidden lg:block text-white">
      <Container>
        <div className="flex justify-between items-center text-xs font-medium font-Jost">
          {/* Left Navigation */}
          <ul className="flex items-center gap-6">
            <li>
              <Link to="/about" className="hover:text-gray-200 transition-colors">
                About Us
              </Link>
            </li>

            {/* My Account Dropdown */}
            <Popover className="relative">
              <PopoverButton className="flex items-center gap-1.5 outline-none cursor-pointer hover:text-gray-200 transition-colors">
                {isAuthenticated ? `Hi, ${user.name}` : "My Account"}
                <IoIosArrowDown className="text-xs" />
              </PopoverButton>
              <PopoverPanel
                anchor="bottom"
                className="flex flex-col bg-white text-[#1A1A1A] p-3 rounded-md shadow-xl text-xs z-50 min-w-[150px] border border-gray-100 mt-2 font-medium"
              >
                {isAuthenticated ? (
                  <>
                    <div className="px-3 py-2 border-b border-gray-100 text-[#595D62]">
                      Signed in as <br />
                      <strong className="text-[#1A1A1A]">{user.email}</strong>
                    </div>
                    <PopoverButton
                      as={Link}
                      to="/account"
                      className="px-3 py-2 hover:bg-gray-50 rounded transition-colors text-[#1A1A1A] font-semibold"
                    >
                      My Dashboard & Orders
                    </PopoverButton>
                    {isAdmin && (
                      <PopoverButton
                        as={Link}
                        to="/admin"
                        className="px-3 py-2 hover:bg-red-50 rounded transition-colors text-[#C53030] font-semibold flex items-center justify-between"
                      >
                        <span>Admin Dashboard</span>
                        <span className="rounded bg-red-100 px-1.5 py-0.2 text-[10px] uppercase font-bold text-[#C53030]">
                          Admin
                        </span>
                      </PopoverButton>
                    )}
                    <PopoverButton
                      as={Link}
                      to="/wishlist"
                      className="px-3 py-2 hover:bg-gray-50 rounded transition-colors"
                    >
                      My Wishlist ({wishlistCount})
                    </PopoverButton>
                    <PopoverButton
                      as={Link}
                      to="/checkout"
                      className="px-3 py-2 hover:bg-gray-50 rounded transition-colors"
                    >
                      Checkout
                    </PopoverButton>
                    <PopoverButton
                      as="button"
                      type="button"
                      onClick={handleLogout}
                      className="text-left px-3 py-2 text-[#C53030] hover:bg-red-50 rounded transition-colors"
                    >
                      Sign Out
                    </PopoverButton>
                  </>
                ) : (
                  <>
                    <PopoverButton
                      as={Link}
                      to="/login"
                      className="px-3 py-2 hover:bg-gray-50 rounded transition-colors"
                    >
                      Sign In
                    </PopoverButton>
                    <PopoverButton
                      as={Link}
                      to="/signup"
                      className="px-3 py-2 hover:bg-gray-50 rounded transition-colors"
                    >
                      Create Account
                    </PopoverButton>
                  </>
                )}
              </PopoverPanel>
            </Popover>

            <li>
              <Link
                to="/wishlist"
                className="hover:text-gray-200 transition-colors flex items-center gap-1"
              >
                Wishlist
                {wishlistCount > 0 && (
                  <span className="bg-white text-[#C53030] text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            </li>
            <li>
              <Link to="/checkout" className="hover:text-gray-200 transition-colors">
                Checkout
              </Link>
            </li>
          </ul>

          {/* Center Promo */}
          <div>
            {banners.announcement?.isEnabled !== false && (
              <p className="font-normal text-white/90">
                {banners.announcement?.text || "Free worldwide shipping on all orders over $150"}
              </p>
            )}
          </div>

          {/* Right Selectors */}
          <ul className="flex items-center gap-5">
            <li>
              <Link to="/contact" className="hover:text-gray-200 transition-colors">
                Store Location
              </Link>
            </li>
            <li className="text-white/40">|</li>

            {/* Currency Selector */}
            <Popover className="relative">
              <PopoverButton className="flex items-center gap-1.5 outline-none cursor-pointer hover:text-gray-200 transition-colors font-semibold">
                <span>Currency: {currency}</span>
                <IoIosArrowDown className="text-xs" />
              </PopoverButton>
              <PopoverPanel
                anchor="bottom"
                className="flex flex-col bg-white text-[#1A1A1A] p-2 rounded-md shadow-xl text-xs z-50 min-w-[130px] border border-gray-100 mt-2 font-medium"
              >
                {currencies.map((curr) => (
                  <PopoverButton
                    key={curr.code}
                    type="button"
                    onClick={() => setCurrency(curr.code)}
                    className={`text-left px-3 py-1.5 rounded transition-colors flex items-center justify-between cursor-pointer ${
                      currency === curr.code
                        ? "bg-red-50 text-[#C53030] font-bold"
                        : "hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <span>{curr.name}</span>
                    <span className="text-[11px] text-gray-400 font-normal">{curr.rate}x</span>
                  </PopoverButton>
                ))}
              </PopoverPanel>
            </Popover>
          </ul>
        </div>
      </Container>
    </div>
  );
};

export default HeaderTop;
