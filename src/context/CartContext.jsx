import React, { useState, useEffect } from "react";
import { storage } from "../utils/storage";
import { CartContext } from "./cart.context";

const CART_STORAGE_KEY = "roiser_cart";
const COUPON_STORAGE_KEY = "roiser_coupon";
export const ALL_COUPONS_STORAGE_KEY = "roiser_store_coupons";

const DEFAULT_COUPONS = [
  {
    id: "cp-1",
    code: "ROISER15",
    discountRate: 0.15,
    label: "15% Promo Discount",
    minPurchase: 0,
    isActive: true,
  },
  {
    id: "cp-2",
    code: "WELCOME15",
    discountRate: 0.15,
    label: "Welcome 15% Off",
    minPurchase: 0,
    isActive: true,
  },
  {
    id: "cp-3",
    code: "ROISER30",
    discountRate: 0.30,
    label: "30% VIP Promo Discount",
    minPurchase: 50,
    isActive: true,
  },
];

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => storage.get(CART_STORAGE_KEY, []));
  const [appliedCoupon, setAppliedCoupon] = useState(() =>
    storage.get(COUPON_STORAGE_KEY, null)
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [lastNotification, setLastNotification] = useState(null);

  useEffect(() => {
    storage.set(CART_STORAGE_KEY, cart);
  }, [cart]);

  useEffect(() => {
    if (appliedCoupon) {
      storage.set(COUPON_STORAGE_KEY, appliedCoupon);
    } else {
      storage.remove(COUPON_STORAGE_KEY);
    }
  }, [appliedCoupon]);

  // Add item to cart
  const addToCart = (product, quantity = 1, size = null, color = null) => {
    const selectedSize = size || (product.sizes && product.sizes[0]) || "One Size";
    const selectedColor = color || (product.colors && product.colors[0]?.name) || "Default";

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) =>
          item.id === product.id &&
          item.selectedSize === selectedSize &&
          item.selectedColor === selectedColor
      );

      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex].quantity += quantity;
        return updated;
      }

      return [
        ...prevCart,
        {
          id: product.id,
          slug: product.slug,
          title: product.title,
          price: product.price,
          originalPrice: product.originalPrice || product.price,
          image: product.image,
          category: product.category,
          brand: product.brand,
          selectedSize,
          selectedColor,
          quantity,
        },
      ];
    });

    setLastNotification(`Added ${product.title} to cart`);
    setIsCartOpen(true);
    setTimeout(() => setLastNotification(null), 3000);
  };

  const removeFromCart = (id, selectedSize, selectedColor) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.id === id &&
            item.selectedSize === selectedSize &&
            item.selectedColor === selectedColor
          )
      )
    );
  };

  const updateQuantity = (id, quantity, selectedSize, selectedColor) => {
    if (quantity <= 0) {
      removeFromCart(id, selectedSize, selectedColor);
      return;
    }

    setCart((prev) =>
      prev.map((item) => {
        if (
          item.id === id &&
          item.selectedSize === selectedSize &&
          item.selectedColor === selectedColor
        ) {
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const [storeCoupons, setStoreCoupons] = useState(() => {
    const saved = storage.get(ALL_COUPONS_STORAGE_KEY, null);
    if (saved && Array.isArray(saved) && saved.length > 0) return saved;
    storage.set(ALL_COUPONS_STORAGE_KEY, DEFAULT_COUPONS);
    return DEFAULT_COUPONS;
  });

  useEffect(() => {
    storage.set(ALL_COUPONS_STORAGE_KEY, storeCoupons);
  }, [storeCoupons]);

  const applyCoupon = (rawCode) => {
    const code = (rawCode || "").trim().toUpperCase();
    if (!code) {
      return { success: false, error: "Please enter a promo code." };
    }

    // Lookup dynamically in active store coupons
    const matched = storeCoupons.find(
      (c) => c.code.toUpperCase() === code && c.isActive !== false
    );

    if (matched) {
      if (matched.minPurchase && cartSubtotal < matched.minPurchase) {
        return {
          success: false,
          error: `Minimum order of $${matched.minPurchase} required for this coupon.`,
        };
      }

      const coupon = {
        code: matched.code,
        discountRate: Number(matched.discountRate),
        label: matched.label || `${Math.round(matched.discountRate * 100)}% Discount`,
      };
      setAppliedCoupon(coupon);
      setLastNotification(`${coupon.label} applied!`);
      setTimeout(() => setLastNotification(null), 3000);
      return { success: true, coupon };
    }

    return { success: false, error: "Invalid or expired promo code." };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const toggleCart = () => setIsCartOpen((prev) => !prev);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Revalidate applied coupon against active store coupons & minPurchase
  useEffect(() => {
    if (!appliedCoupon) return;
    const matched = storeCoupons.find(
      (c) => c.code.toUpperCase() === appliedCoupon.code?.toUpperCase()
    );
    if (
      !matched ||
      matched.isActive === false ||
      (matched.minPurchase && cartSubtotal < matched.minPurchase)
    ) {
      setAppliedCoupon(null);
    }
  }, [appliedCoupon, storeCoupons, cartSubtotal]);

  const discountRate = appliedCoupon ? appliedCoupon.discountRate : 0;
  const discountAmount = Number((cartSubtotal * discountRate).toFixed(2));

  const addStoreCoupon = (newCoupon) => {
    const coupon = {
      ...newCoupon,
      id: "cp-" + Date.now(),
      code: newCoupon.code.trim().toUpperCase(),
      discountRate: Number(newCoupon.discountRate),
      minPurchase: Number(newCoupon.minPurchase || 0),
      isActive: newCoupon.isActive !== false,
    };
    setStoreCoupons((prev) => [coupon, ...prev]);
    return coupon;
  };

  const updateStoreCoupon = (id, updates) => {
    setStoreCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  const deleteStoreCoupon = (id) => {
    setStoreCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        appliedCoupon,
        discountRate,
        discountAmount,
        applyCoupon,
        removeCoupon,
        storeCoupons,
        addStoreCoupon,
        updateStoreCoupon,
        deleteStoreCoupon,
        isCartOpen,
        openCart,
        closeCart,
        toggleCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        lastNotification,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
