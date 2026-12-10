import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiSearch } from "react-icons/fi";
import { useCurrency } from "../../hooks/useCurrency";

export const SearchDropdown = ({
  results = [],
  query = "",
  totalResultsCount = 0,
  onSelect,
  onViewAll,
  isLoading = false,
}) => {
  const { formatPrice } = useCurrency();

  if (!query.trim()) return null;

  return (
    <div
      role="listbox"
      aria-label="Search suggestions"
      className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[420px] overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-2xl backdrop-blur-md"
    >
      {isLoading ? (
        <div className="flex items-center justify-center p-6 text-sm text-gray-500">
          <div className="size-4 animate-spin rounded-full border-2 border-red-500 border-t-transparent mr-2" />
          Searching products...
        </div>
      ) : results.length > 0 ? (
        <div className="p-2">
          <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            <span>Products ({totalResultsCount})</span>
            <span className="text-[10px] lowercase text-gray-400">showing top {results.length}</span>
          </div>

          <ul className="divide-y divide-gray-50">
            {results.map((product) => {
              const imageSrc =
                product.image ||
                product.gallery?.[0] ||
                product.thumbnail ||
                product.images?.[0] ||
                "https://placehold.co/80x80/f3f4f6/9ca3af?text=Product";
              const stockCount = product.stockCount ?? product.stock;

              const targetUrl = product.slug ? `/product/${product.slug}` : `/product/${product.id}`;

              return (
                <li key={product.id}>
                  <Link
                    to={targetUrl}
                    onClick={onSelect}
                    className="flex items-center gap-3.5 rounded-md p-2.5 transition-colors hover:bg-gray-50"
                  >
                    <div className="size-12 shrink-0 overflow-hidden rounded-md border border-gray-100 bg-gray-50">
                      <img
                        src={imageSrc}
                        alt={product.title}
                        className="size-full object-cover object-center"
                        loading="lazy"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-medium text-gray-900 group-hover:text-[#C53030]">
                        {product.title}
                      </h4>
                      <div className="mt-0.5 flex items-center gap-2 text-xs">
                        <span className="font-semibold text-[#C53030]">
                          {formatPrice(product.price)}
                        </span>
                        {product.category && (
                          <>
                            <span className="text-gray-300">•</span>
                            <span className="capitalize text-gray-500">{product.category}</span>
                          </>
                        )}
                        {stockCount !== undefined && stockCount <= 5 && stockCount > 0 && (
                          <span className="rounded bg-amber-50 px-1 text-[10px] font-medium text-amber-600">
                            Only {stockCount} left
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-1 border-t border-gray-100 p-2">
            <button
              type="button"
              onClick={onViewAll}
              className="flex w-full items-center justify-center gap-1.5 rounded-md bg-gray-50 py-2.5 text-xs font-semibold text-[#C53030] transition-colors hover:bg-red-50 hover:text-[#C93232]"
            >
              <span>View all {totalResultsCount} results for "{query}"</span>
              <FiArrowRight className="text-sm" />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center">
          <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-gray-100 text-gray-400">
            <FiSearch className="text-lg" />
          </div>
          <p className="text-sm font-semibold text-gray-800">No products found</p>
          <p className="mt-0.5 text-xs text-gray-500">
            No matches found for "{query}". Try checking your spelling or using different keywords.
          </p>
        </div>
      )}
    </div>
  );
};
