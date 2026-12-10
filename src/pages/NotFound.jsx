import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Container from "../components/common/Container";
import Button from "../components/common/Button";
import ProductCard from "../components/common/ProductCard";
import { useCatalog } from "../hooks/useCatalog";
import {
  FiHome,
  FiShoppingBag,
  FiArrowLeft,
  FiSearch,
  FiHelpCircle,
  FiCompass,
  FiAlertCircle,
} from "react-icons/fi";

const POPULAR_TAGS = [
  { label: "Women's Fashion", query: "womens-dresses" },
  { label: "Men's Shirts", query: "mens-shirts" },
  { label: "Footwear", query: "shoes" },
  { label: "Beauty & Skincare", query: "beauty" },
  { label: "Watches & Jewelry", query: "watches" },
];

const NotFound = () => {
  const navigate = useNavigate();
  const { products } = useCatalog();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/shop");
    }
  };

  // Curate 4 top in-stock products for discovery
  const trendingProducts = useMemo(() => {
    return (products || [])
      .filter((p) => p?.inStock && Number(p?.rating || 0) >= 4.0)
      .slice(0, 4);
  }, [products]);

  return (
    <>
      <Helmet>
        <title>404 Page Not Found | Roiser Luxury Fashion</title>
        <meta
          name="description"
          content="The page you are looking for is unavailable. Explore our curated collections at Roiser."
        />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-[85vh] bg-gradient-to-b from-gray-50/70 via-white to-gray-50/40 py-12 md:py-20">
        <Container>
          {/* Main Hero Card */}
          <div className="mx-auto max-w-3xl text-center">
            {/* Top Pill Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-red-50/90 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#C53030] shadow-2xs">
              <FiAlertCircle className="text-xs" />
              <span>404 Error &bull; Lost In The Runway</span>
            </div>

            {/* Giant Luxury 404 Headline */}
            <div className="relative my-4 select-none">
              <span className="font-Jost text-8xl sm:text-9xl md:text-[11rem] font-extrabold tracking-tighter bg-gradient-to-b from-gray-900 via-gray-800 to-gray-400 bg-clip-text text-transparent leading-none drop-shadow-xs">
                404
              </span>
            </div>

            {/* Sub-headline & Description */}
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-gray-900 font-Jost">
              Looks like this piece is out of frame.
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-xs sm:text-sm text-gray-500 leading-relaxed">
              The link you followed may have expired, been archived, or never existed in our current season. Let&apos;s get you back on trend.
            </p>

            {/* Integrated Quick Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto mt-8 flex max-w-md items-center rounded-2xl border border-gray-200 bg-white p-1.5 shadow-sm transition-all focus-within:border-red-500 focus-within:ring-3 focus-within:ring-red-100"
            >
              <div className="flex items-center pl-3 text-gray-400">
                <FiSearch className="text-base" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog for dresses, shirts, shoes..."
                className="w-full bg-transparent px-3 py-2 text-xs font-medium text-gray-900 placeholder-gray-400 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#C53030] px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-[#c93232] transition cursor-pointer"
              >
                Search
              </button>
            </form>

            {/* Quick Department Tags */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-[11px] font-semibold text-gray-400">Trending:</span>
              {POPULAR_TAGS.map((tag) => (
                <Link
                  key={tag.label}
                  to={`/shop?q=${encodeURIComponent(tag.query)}`}
                  className="rounded-full border border-gray-200 bg-white px-3 py-1 text-[11px] font-medium text-gray-600 transition hover:border-[#E53E3E] hover:text-[#C53030] hover:shadow-2xs"
                >
                  {tag.label}
                </Link>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-xs font-bold text-gray-700 shadow-2xs hover:bg-gray-50 transition cursor-pointer"
              >
                <FiArrowLeft className="text-sm" />
                <span>Previous Page</span>
              </button>

              <Link to="/">
                <Button variant="primary" size="md" className="rounded-xl flex items-center gap-2">
                  <FiHome className="text-sm" />
                  <span>Store Homepage</span>
                </Button>
              </Link>

              <Link to="/shop">
                <Button variant="outlineDark" size="md" className="rounded-xl flex items-center gap-2">
                  <FiShoppingBag className="text-sm" />
                  <span>Browse All Products</span>
                </Button>
              </Link>
            </div>
          </div>

          {/* Curated Recommendations Section */}
          {trendingProducts.length > 0 && (
            <div className="mt-16 sm:mt-24 border-t border-gray-200/80 pt-12">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-8">
                <div>
                  <div className="flex items-center gap-2">
                    <FiCompass className="text-[#C53030] text-lg" />
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900 font-Jost uppercase tracking-wider">
                      While You&apos;re Here
                    </h2>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Explore curated arrivals loved by shoppers this week
                  </p>
                </div>

                <Link
                  to="/shop"
                  className="text-xs font-bold text-[#C53030] hover:underline self-start sm:self-auto"
                >
                  View Full Catalog &rarr;
                </Link>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 sm:gap-6">
                {trendingProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}

          {/* Need Assistance Footer Box */}
          <div className="mt-12 rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs text-center max-w-xl mx-auto">
            <div className="flex items-center justify-center gap-2 text-gray-400 mb-1">
              <FiHelpCircle className="text-base text-gray-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Need Help Finding Something?
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Our support team is available 24/7. Reach out directly or browse our FAQ page.
            </p>
            <div className="mt-4 flex items-center justify-center gap-4 text-xs font-bold text-[#C53030]">
              <Link to="/faq" className="hover:underline">
                Read FAQs &rarr;
              </Link>
              <span className="text-gray-300">&bull;</span>
              <Link to="/contact" className="hover:underline">
                Contact Concierge &rarr;
              </Link>
            </div>
          </div>
        </Container>
      </div>
    </>
  );
};

export default NotFound;
