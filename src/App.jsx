import React, { Suspense, lazy, useEffect, useState } from "react";
import "./index.css";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import RootLayout from "./components/layout/RootLayout";
import Loader from "./components/Loader";
import ReactLenis from "lenis/react";
import ScrollToTop from "./components/ScrollToTop";
import BackToTop from "./components/BackToTop";
import { useAuth } from "./hooks/useAuth";
import { MOBILE_SCROLL_QUERY } from "./utils/scrollToTop";

// Code-split pages for production performance
const Home = lazy(() => import("./pages/Home"));
const Shop = lazy(() => import("./pages/Shop"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Cart = lazy(() => import("./pages/Cart"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const About = lazy(() => import("./pages/About"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Contact = lazy(() => import("./pages/Contact"));
const Account = lazy(() => import("./pages/Account"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Admin Dashboard Components
const AdminLayout = lazy(() =>
  import("./components/admin/AdminLayout").then((m) => ({ default: m.AdminLayout }))
);
const AdminOverview = lazy(() =>
  import("./pages/admin/AdminOverview").then((m) => ({ default: m.AdminOverview }))
);
const AdminOrders = lazy(() =>
  import("./pages/admin/AdminOrders").then((m) => ({ default: m.AdminOrders }))
);
const AdminProducts = lazy(() =>
  import("./pages/admin/AdminProducts").then((m) => ({ default: m.AdminProducts }))
);
const AdminInventory = lazy(() =>
  import("./pages/admin/AdminInventory").then((m) => ({ default: m.AdminInventory }))
);
const AdminCoupons = lazy(() =>
  import("./pages/admin/AdminCoupons").then((m) => ({ default: m.AdminCoupons }))
);
const AdminCustomers = lazy(() =>
  import("./pages/admin/AdminCustomers").then((m) => ({ default: m.AdminCustomers }))
);
const AdminBanners = lazy(() =>
  import("./pages/admin/AdminBanners").then((m) => ({ default: m.AdminBanners }))
);
const AdminReviews = lazy(() =>
  import("./pages/admin/AdminReviews").then((m) => ({ default: m.AdminReviews }))
);

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    );
  }

  return children;
};

const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    );
  }

  if (!isAdmin) {
    return <Navigate to="/account" replace />;
  }

  return children;
};

function App() {
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    window.matchMedia(MOBILE_SCROLL_QUERY).matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_SCROLL_QUERY);
    const handleViewportChange = (event) => {
      setIsMobileViewport(event.matches);
    };

    mediaQuery.addEventListener("change", handleViewportChange);
    return () => mediaQuery.removeEventListener("change", handleViewportChange);
  }, []);

  return (
    <ReactLenis
      root
      autoRaf={!isMobileViewport}
      options={{
        lerp: 0.12,
        smoothWheel: !isMobileViewport,
        syncTouch: false,
        wheelMultiplier: 1.2,
      }}
    >
      <ScrollToTop />
      <BackToTop />
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<RootLayout />}>
            {/* Core Home & Shop */}
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />

            {/* Dynamic Product Details by slug */}
            <Route path="product/:slug" element={<ProductDetails />} />

            {/* E-Commerce Flows */}
            <Route path="cart" element={<Cart />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route
              path="checkout"
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              }
            />
            <Route
              path="order-success/:orderId"
              element={
                <ProtectedRoute>
                  <OrderSuccess />
                </ProtectedRoute>
              }
            />

            {/* Editorial & Information */}
            <Route path="about" element={<About />} />
            <Route path="faq" element={<FAQ />} />
            <Route path="contact" element={<Contact />} />

            {/* Authentication */}
            <Route
              path="account"
              element={
                <ProtectedRoute>
                  <Account />
                </ProtectedRoute>
              }
            />
            <Route path="login" element={<Login />} />
            <Route path="signup" element={<Signup />} />

            {/* Backwards compatibility aliases for previous prototype routes */}
            <Route path="shopgrid" element={<Navigate to="/shop" replace />} />
            <Route path="shop_grid" element={<Navigate to="/shop" replace />} />
            <Route
              path="productdetails"
              element={<Navigate to="/product/monica-diara-party-dress" replace />}
            />
          </Route>

          {/* Admin Dashboard Routes (Strictly Restricted) */}
          <Route
            path="admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="banners" element={<AdminBanners />} />
            <Route path="reviews" element={<AdminReviews />} />
          </Route>

          {/* 404 Catch-All */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ReactLenis>
  );
}

export default App;
