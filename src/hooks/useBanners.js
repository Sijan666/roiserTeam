import { useContext } from "react";
import { BannerContext } from "../context/banner.context";

export const useBanners = () => {
  const context = useContext(BannerContext);
  if (!context) {
    throw new Error("useBanners must be used within a BannerProvider");
  }
  return context;
};
