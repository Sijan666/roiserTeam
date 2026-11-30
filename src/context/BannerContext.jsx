import React, { createContext, useContext, useState, useEffect } from "react";
import { storage } from "../utils/storage";

const BANNER_STORAGE_KEY = "roiser_site_banners";

const DEFAULT_BANNER_CONFIG = {
  announcement: {
    text: "Free worldwide shipping on all orders over $150",
    badge: "SALE",
    saleButtonText: "Get 30% off today",
    saleButtonLink: "/shop",
    isEnabled: true,
  },
  heroBanner: {
    badge: "The new season",
    heading: "A little more refined.",
    subheading: "Thoughtful tailoring, tactile fabrics, and an edit made for real life.",
    primaryButtonText: "Explore Shop",
    primaryButtonLink: "/shop",
  },
};

const BannerContext = createContext(null);

export const BannerProvider = ({ children }) => {
  const [banners, setBanners] = useState(() => {
    const saved = storage.get(BANNER_STORAGE_KEY, null);
    if (saved && typeof saved === "object") {
      return { ...DEFAULT_BANNER_CONFIG, ...saved };
    }
    return DEFAULT_BANNER_CONFIG;
  });

  useEffect(() => {
    storage.set(BANNER_STORAGE_KEY, banners);
  }, [banners]);

  const updateBanners = (section, updates) => {
    setBanners((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        ...updates,
      },
    }));
  };

  const resetBanners = () => {
    setBanners(DEFAULT_BANNER_CONFIG);
  };

  return (
    <BannerContext.Provider value={{ banners, updateBanners, resetBanners }}>
      {children}
    </BannerContext.Provider>
  );
};

export const useBanners = () => {
  const context = useContext(BannerContext);
  if (!context) {
    throw new Error("useBanners must be used within a BannerProvider");
  }
  return context;
};
