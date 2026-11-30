import React, { useEffect, useState } from "react";
import { fetchProductCatalog } from "../data/products";
import { CatalogContext } from "./catalog.context";
import { storage } from "../utils/storage";

const CUSTOM_PRODUCTS_KEY = "roiser_custom_products";
const DELETED_PRODUCTS_KEY = "roiser_deleted_products";
const UPDATED_PRODUCTS_KEY = "roiser_updated_products";

export const CatalogProvider = ({ children }) => {
  const [baseCatalog, setBaseCatalog] = useState({ products: [], categories: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  const [customProducts, setCustomProducts] = useState(() => storage.get(CUSTOM_PRODUCTS_KEY, []));
  const [deletedIds, setDeletedIds] = useState(() => storage.get(DELETED_PRODUCTS_KEY, []));
  const [updatedProducts, setUpdatedProducts] = useState(() => storage.get(UPDATED_PRODUCTS_KEY, {}));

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
    const controller = new AbortController();

    const loadCatalog = async () => {
      setLoading(true);
      setError(null);
      try {
        const nextCatalog = await fetchProductCatalog(controller.signal);
        setBaseCatalog(nextCatalog);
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

  const retry = () => setReloadCount((count) => count + 1);

  // Compute merged products
  const products = [
    ...customProducts,
    ...baseCatalog.products
      .filter((p) => !deletedIds.includes(p.id))
      .map((p) => (updatedProducts[p.id] ? { ...p, ...updatedProducts[p.id] } : p)),
  ];

  const addProduct = (newProduct) => {
    const id = "custom-" + Date.now();
    const slug = newProduct.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const product = {
      ...newProduct,
      id,
      slug,
      rating: newProduct.rating || 5.0,
      reviewCount: 1,
      inStock: (newProduct.stockCount || 10) > 0,
      stockCount: Number(newProduct.stockCount || 10),
      isFeatured: !!newProduct.isFeatured,
      isDeal: !!newProduct.isDeal,
    };
    setCustomProducts((prev) => [product, ...prev]);
    return product;
  };

  const updateProduct = (id, updates) => {
    if (customProducts.some((p) => p.id === id)) {
      setCustomProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
      );
    } else {
      setUpdatedProducts((prev) => ({
        ...prev,
        [id]: { ...(prev[id] || {}), ...updates },
      }));
    }
  };

  const deleteProduct = (id) => {
    if (customProducts.some((p) => p.id === id)) {
      setCustomProducts((prev) => prev.filter((p) => p.id !== id));
    } else {
      setDeletedIds((prev) => [...prev, id]);
    }
  };

  return (
    <CatalogContext.Provider
      value={{
        products,
        categories: baseCatalog.categories,
        loading,
        error,
        retry,
        addProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};
