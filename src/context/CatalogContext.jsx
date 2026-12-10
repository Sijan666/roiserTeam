import React, { useEffect, useState, useMemo } from "react";
import { fetchProductCatalog } from "../data/products";
import { CatalogContext } from "./catalog.context";
import { storage } from "../utils/storage";

const CUSTOM_PRODUCTS_KEY = "roiser_custom_products";
const DELETED_PRODUCTS_KEY = "roiser_deleted_products";
const UPDATED_PRODUCTS_KEY = "roiser_updated_products";
const USER_REVIEWS_KEY = "roiser_user_reviews";
const REVIEW_OVERRIDES_KEY = "roiser_review_overrides";
const DELETED_REVIEWS_KEY = "roiser_deleted_reviews";
const CATALOG_CACHE_KEY = "roiser_catalog_cache";

const readCachedCatalog = () => {
  const cached = storage.get(CATALOG_CACHE_KEY, null);
  return cached && Array.isArray(cached.products) && Array.isArray(cached.categories)
    ? cached
    : { products: [], categories: [] };
};

const toCleanSlug = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const CatalogProvider = ({ children }) => {
  const [baseCatalog, setBaseCatalog] = useState(readCachedCatalog);
  const [loading, setLoading] = useState(() => !readCachedCatalog().products.length);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  const [customProducts, setCustomProducts] = useState(() => {
    const saved = storage.get(CUSTOM_PRODUCTS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [deletedIds, setDeletedIds] = useState(() => {
    const saved = storage.get(DELETED_PRODUCTS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [updatedProducts, setUpdatedProducts] = useState(() => {
    const saved = storage.get(UPDATED_PRODUCTS_KEY, {});
    return saved && typeof saved === "object" ? saved : {};
  });
  const [userReviews, setUserReviews] = useState(() => {
    const saved = storage.get(USER_REVIEWS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [reviewOverrides, setReviewOverrides] = useState(() => {
    const saved = storage.get(REVIEW_OVERRIDES_KEY, {});
    return saved && typeof saved === "object" ? saved : {};
  });
  const [deletedReviewIds, setDeletedReviewIds] = useState(() => {
    const saved = storage.get(DELETED_REVIEWS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  useEffect(() => {
    storage.set(CUSTOM_PRODUCTS_KEY, customProducts);
  }, [customProducts]);

  useEffect(() => {
    storage.set(DELETED_PRODUCTS_KEY, deletedIds);
  }, [deletedIds]);

  useEffect(() => {
    storage.set(UPDATED_PRODUCTS_KEY, updatedProducts);
  }, [updatedProducts]);

  useEffect(() => {
    storage.set(USER_REVIEWS_KEY, userReviews);
  }, [userReviews]);

  useEffect(() => {
    storage.set(REVIEW_OVERRIDES_KEY, reviewOverrides);
  }, [reviewOverrides]);

  useEffect(() => {
    storage.set(DELETED_REVIEWS_KEY, deletedReviewIds);
  }, [deletedReviewIds]);

  useEffect(() => {
    const controller = new AbortController();

    const loadCatalog = async () => {
      setError(null);
      try {
        const nextCatalog = await fetchProductCatalog(controller.signal);
        setBaseCatalog(nextCatalog);
        storage.set(CATALOG_CACHE_KEY, nextCatalog);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError
              : new Error("Unable to load the product catalog.")
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadCatalog();
    return () => controller.abort();
  }, [reloadCount]);

  const retry = () => {
    if (!baseCatalog.products.length) setLoading(true);
    setReloadCount((count) => count + 1);
  };

  // Compute merged products
  const products = useMemo(() => {
    return [
      ...customProducts,
      ...baseCatalog.products
        .filter((p) => !deletedIds.includes(p.id))
        .map((p) => (updatedProducts[p.id] ? { ...p, ...updatedProducts[p.id] } : p)),
    ];
  }, [customProducts, baseCatalog.products, deletedIds, updatedProducts]);

  // Keep category counts accurate when products are added/deleted
  const categories = useMemo(() => {
    if (!baseCatalog.categories.length) return [];
    const counts = products.reduce((acc, p) => {
      if (p?.category) acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {});
    return baseCatalog.categories.map((cat) =>
      cat.slug === "all"
        ? { ...cat, count: products.length }
        : { ...cat, count: counts[cat.slug] || 0 }
    );
  }, [baseCatalog.categories, products]);

  const addProduct = (newProduct) => {
    const uniqueSuffix = Date.now().toString().slice(-6);
    const id = `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const baseSlug = toCleanSlug(newProduct.title) || "product";
    const slug = `${baseSlug}-${uniqueSuffix}`;
    const price = Number(newProduct.price || 0);
    const stockCount = Math.max(0, Number(newProduct.stockCount ?? 10));
    const image =
      newProduct.image ||
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&auto=format&fit=crop&q=60";

    const product = {
      ...newProduct,
      id,
      slug,
      brand: newProduct.brand || "Roiser",
      price,
      originalPrice: Number((price * 1.2).toFixed(2)),
      badge: stockCount === 0 ? "Sold Out" : "New",
      badgeType: stockCount === 0 ? "sale" : "primary",
      rating: Number(newProduct.rating || 5.0),
      reviewCount: 0,
      image,
      gallery: Array.isArray(newProduct.gallery) && newProduct.gallery.length ? newProduct.gallery : [image],
      shortDescription: newProduct.description || "Premium quality fashion piece.",
      description: newProduct.description || "Premium quality fashion piece.",
      additionalInfo: {
        sku: `SKU-${uniqueSuffix}`,
        warranty: "1 Year Official Warranty",
        shipping: "Free Express Delivery in 2-4 days",
        origin: "Imported Authentic",
      },
      sizes: Array.isArray(newProduct.sizes) && newProduct.sizes.length ? newProduct.sizes : ["S", "M", "L", "XL"],
      colors:
        Array.isArray(newProduct.colors) && newProduct.colors.length
          ? newProduct.colors
          : [
              { name: "Default", hex: "#1A1A1A" },
              { name: "Silver", hex: "#C0C0C0" },
            ],
      inStock: stockCount > 0,
      stockCount,
      isFeatured: !!newProduct.isFeatured,
      isDeal: !!newProduct.isDeal,
      tags: Array.isArray(newProduct.tags) && newProduct.tags.length ? newProduct.tags : [newProduct.category || "fashion"],
      reviews: [],
    };
    setCustomProducts((prev) => [product, ...prev]);
    return product;
  };

  const updateProduct = (id, updates) => {
    const normalized = { ...updates };
    if (updates.stockCount !== undefined) {
      normalized.stockCount = Math.max(0, Number(updates.stockCount));
      normalized.inStock = normalized.stockCount > 0;
    }
    if (updates.image) {
      normalized.gallery = [updates.image];
    }

    if (customProducts.some((p) => p.id === id)) {
      setCustomProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...normalized } : p))
      );
    } else {
      setUpdatedProducts((prev) => ({
        ...prev,
        [id]: { ...(prev[id] || {}), ...normalized },
      }));
    }
  };

  const batchUpdateStock = (updatesList) => {
    if (!Array.isArray(updatesList) || updatesList.length === 0) return;
    const updatesMap = {};
    updatesList.forEach(({ id, stockCount }) => {
      updatesMap[id] = Math.max(0, Number(stockCount));
    });

    setCustomProducts((prev) =>
      prev.map((p) =>
        updatesMap[p.id] !== undefined
          ? {
              ...p,
              stockCount: updatesMap[p.id],
              inStock: updatesMap[p.id] > 0,
            }
          : p
      )
    );

    setUpdatedProducts((prev) => {
      const next = { ...prev };
      updatesList.forEach(({ id, stockCount }) => {
        const count = Math.max(0, Number(stockCount));
        next[id] = {
          ...(next[id] || {}),
          stockCount: count,
          inStock: count > 0,
        };
      });
      return next;
    });
  };

  const deleteProduct = (id) => {
    if (customProducts.some((p) => p.id === id)) {
      setCustomProducts((prev) => prev.filter((p) => p.id !== id));
    } else {
      setDeletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  // Review submission and moderation (supports both user-submitted and catalog seed reviews)
  const addReview = (reviewData) => {
    const newReview = {
      id: `rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      productId: reviewData.productId,
      productTitle: reviewData.productTitle || "Product",
      reviewerName: reviewData.reviewerName || "Verified Buyer",
      reviewerEmail: reviewData.reviewerEmail || "",
      rating: Math.min(5, Math.max(1, Number(reviewData.rating || 5))),
      comment: reviewData.comment || "",
      status: "approved",
      createdAt: new Date().toISOString(),
    };

    setUserReviews((prev) => [newReview, ...prev]);
    return newReview;
  };

  const updateReviewStatus = (reviewId, status) => {
    if (userReviews.some((r) => r.id === reviewId)) {
      setUserReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, status } : r))
      );
    } else {
      setReviewOverrides((prev) => ({
        ...prev,
        [reviewId]: status,
      }));
    }
  };

  const deleteReview = (reviewId) => {
    if (userReviews.some((r) => r.id === reviewId)) {
      setUserReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } else {
      setDeletedReviewIds((prev) => (prev.includes(reviewId) ? prev : [...prev, reviewId]));
    }
  };

  return (
    <CatalogContext.Provider
      value={{
        products,
        categories,
        loading,
        error,
        retry,
        addProduct,
        updateProduct,
        batchUpdateStock,
        deleteProduct,
        userReviews,
        reviewOverrides,
        deletedReviewIds,
        addReview,
        updateReviewStatus,
        deleteReview,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};
