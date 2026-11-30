/**
 * Shared stock calculation helpers ensuring 100% synchronization across:
 * - AdminOverview
 * - AdminInventory
 * - AdminLayout (sidebar badges)
 * - AdminProducts
 * - Storefront & Checkout
 */

export const getProductStock = (product) => {
  if (!product) return 0;

  // If explicitly flagged as out of stock and stockCount is 0 or unassigned
  if (product.inStock === false && (product.stockCount === undefined || product.stockCount === null || Number(product.stockCount) === 0)) {
    return 0;
  }

  // If stockCount is directly provided as number or numeric string
  if (product.stockCount !== undefined && product.stockCount !== null) {
    const parsed = Number(product.stockCount);
    if (!Number.isNaN(parsed)) {
      return Math.max(0, parsed);
    }
  }

  // Fallback based on inStock boolean
  if (product.inStock === false) return 0;
  return 10;
};

export const isProductOutOfStock = (product) => {
  return getProductStock(product) === 0;
};

export const isProductLowStock = (product, threshold = 5) => {
  const stock = getProductStock(product);
  return stock > 0 && stock <= threshold;
};

export const isProductWarningStock = (product, threshold = 5) => {
  const stock = getProductStock(product);
  return stock <= threshold;
};
