import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useLenis } from "lenis/react";
import { scrollToTop } from "../utils/scrollToTop";
import Container from "../components/common/Container";
import CatalogStatus from "../components/common/CatalogStatus";
import Button from "../components/common/Button";
import Rating from "../components/common/Rating";
import ProductCard from "../components/common/ProductCard";
import ProductSeo from "../components/layout/ProductSeo";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { useCatalog } from "../hooks/useCatalog";
import { useCurrency } from "../hooks/useCurrency";
import { useAuth } from "../hooks/useAuth";
import VirtualTryOnModal from "../components/VirtualTryOnModal";

import {
  FaCamera,
  FaHeart,
  FaRegHeart,
  FaShippingFast,
  FaUndoAlt,
  FaShieldAlt,
} from "react-icons/fa";
import { HiOutlineShoppingBag } from "react-icons/hi";
import { IoIosArrowForward } from "react-icons/io";

const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { products, loading, error, retry, userReviews, reviewOverrides, deletedReviewIds, addReview } = useCatalog();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { formatPrice: formatCurrency } = useCurrency();
  const { user } = useAuth();
  const lenis = useLenis();
  const previousSlug = useRef(slug);

  const product = products.find((p) => p.slug === slug || p.id === slug || String(p.id) === String(slug));

  const [userSelectedImage, setUserSelectedImage] = useState(null);
  const [userSelectedSize, setUserSelectedSize] = useState(null);
  const [userSelectedColor, setUserSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description"); // 'description' | 'additional' | 'reviews'
  const [isTryOnOpen, setIsTryOnOpen] = useState(false);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Reset component state when navigating between products
  useEffect(() => {
    if (previousSlug.current === slug) return;

    previousSlug.current = slug;
    scrollToTop(lenis);
    setUserSelectedImage(null);
    setUserSelectedSize(null);
    setUserSelectedColor(null);
    setQuantity(1);
    setActiveTab("description");
    setIsTryOnOpen(false);
  }, [lenis, slug]);

  const activeImage = userSelectedImage || product?.image;
  const selectedSize =
    userSelectedSize || (product?.sizes ? product.sizes[0] : "One Size");
  const selectedColor =
    userSelectedColor || (product?.colors ? product.colors[0]?.name : "Default");

  if (loading || error) {
    return (
      <>
        <ProductSeo product={product} />
        <CatalogStatus loading={loading} error={error} onRetry={retry} />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <ProductSeo product={product} />
        <Container className="py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
          <Link to="/shop">
            <Button variant="primary">Return to Shop</Button>
          </Link>
        </Container>
      </>
    );
  }

  const inWishlist = isInWishlist(product.id);
  const isOutOfStock = !product.inStock || (product.stockCount !== undefined && product.stockCount <= 0);
  const isTryOnAvailable = [
    "mens-shirts",
    "tops",
    "womens-dresses",
    "mens-watches",
    "womens-watches",
  ].includes(product.category);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity, selectedSize, selectedColor);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity, selectedSize, selectedColor);
    navigate("/checkout");
  };

  // Related products from same category
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <>
      <ProductSeo product={product} />
      <VirtualTryOnModal
        isOpen={isTryOnOpen}
        onClose={() => setIsTryOnOpen(false)}
        dressImageUrl={activeImage || product.image}
        productType={
          ["mens-watches", "womens-watches"].includes(product.category)
            ? "watch"
            : "garment"
        }
      />

      {/* Breadcrumb Header */}
      <div className="bg-[#F5F5F3] py-8 md:py-12 border-b border-gray-200">
        <Container>
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#595D62]">
            <Link to="/" className="hover:text-[#1A1A1A]">
              Home
            </Link>
            <IoIosArrowForward className="text-xs" />
            <Link to="/shop" className="hover:text-[#1A1A1A]">
              Shop
            </Link>
            <IoIosArrowForward className="text-xs" />
            <Link
              to={`/shop?category=${product.category}`}
              className="capitalize hover:text-[#1A1A1A]"
            >
              {product.category}
            </Link>
            <IoIosArrowForward className="text-xs" />
            <span className="text-[#1A1A1A] font-semibold truncate max-w-[200px] sm:max-w-xs">
              {product.title}
            </span>
          </div>
        </Container>
      </div>

      {/* Product Detail Section */}
      <Container className="py-10 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
          {/* Left Column: Image Gallery */}
          <div className="flex flex-col-reverse sm:flex-row gap-4 items-start">
            {/* Thumbnail selector */}
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible w-full sm:w-20 shrink-0">
              {product.gallery?.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setUserSelectedImage(img)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 bg-[#F6F6F7] rounded-md border-2 transition-all overflow-hidden flex items-center justify-center shrink-0 cursor-pointer ${
                    activeImage === img
                      ? "border-[#E53E3E] shadow-sm"
                      : "border-transparent hover:border-gray-300"
                  }`}
                >
                  <img
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    className={`w-full h-full ${
                      img?.includes("dummyjson") ? "object-contain p-1" : "object-cover"
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Main Stage Image */}
            <div className="flex-1 w-full bg-[#F6F6F7] rounded-lg aspect-square flex items-center justify-center relative overflow-hidden shadow-xs">
              {product.badge && (
                <span className="absolute top-4 left-4 z-10 bg-[#C53030] text-white text-xs font-bold uppercase px-3 py-1 rounded-sm shadow-xs">
                  {product.badge}
                </span>
              )}
              <img
                src={activeImage || product.image}
                alt={product.title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80";
                }}
                className={`w-full h-full ${
                  (activeImage || product.image)?.includes("dummyjson")
                    ? "object-contain p-6"
                    : "object-cover"
                }`}
              />
              {isTryOnAvailable && (
                <button
                  type="button"
                  onClick={() => setIsTryOnOpen(true)}
                  className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-2 rounded-md bg-white/95 px-4 py-2.5 text-sm font-semibold text-[#1A1A1A] shadow-md transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E53E3E]"
                >
                  <FaCamera aria-hidden="true" />
                  Try it on
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Product Meta, Pricing, Options */}
          <div className="space-y-6">
            <div>
              <p className="text-xs sm:text-sm uppercase font-semibold text-[#C53030] tracking-widest mb-1.5">
                {product.brand} &bull; {product.category}
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1A1A1A] font-Jost leading-tight">
                {product.title}
              </h1>

              <div className="flex items-center gap-3 mt-3">
                <Rating value={product.rating} reviewCount={product.reviewCount} size="md" />
                <span className="text-xs text-gray-400">|</span>
                {isOutOfStock ? (
                  <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                    Out of Stock
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                    In Stock ({product.stockCount} items left)
                  </span>
                )}
              </div>
            </div>

            {/* Price Box */}
            <div className="flex items-baseline gap-4 py-4 border-y border-gray-100">
              <span className="text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-lg text-[#595D62] line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
              {product.originalPrice && (
                <span className="text-xs font-bold text-[#C53030] bg-red-50 px-2.5 py-1 rounded">
                  Save {formatCurrency(product.originalPrice - product.price)}
                </span>
              )}
            </div>

            {/* Short Description */}
            <p className="text-sm text-[#595D62] leading-relaxed">
              {product.shortDescription || product.description}
            </p>

            {/* Color Selector */}
            {product.colors && product.colors.length > 0 && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-2.5">
                  Color: <span className="text-[#595D62] font-normal">{selectedColor}</span>
                </label>
                <div className="flex items-center gap-3">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setUserSelectedColor(c.name)}
                      title={c.name}
                      className={`w-8 h-8 rounded-full border-2 transition-all p-0.5 cursor-pointer ${
                        selectedColor === c.name
                          ? "border-[#1A1A1A] scale-110 shadow-sm"
                          : "border-transparent hover:border-gray-300"
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full border border-black/10"
                        style={{ backgroundColor: c.hex }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-2.5">
                  Select Size: <span className="text-[#595D62] font-normal">{selectedSize}</span>
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setUserSelectedSize(s)}
                      className={`px-4 py-2 text-xs font-bold rounded-sm border transition-colors cursor-pointer ${
                        selectedSize === s
                          ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                          : "bg-white text-[#1A1A1A] border-gray-200 hover:border-black"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity and Actions */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-3">
                {/* Stepper */}
                <div className={`inline-flex items-center border rounded-[3px] bg-white ${isOutOfStock ? 'opacity-50 border-gray-200' : 'border-gray-300'}`}>
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 sm:py-3 text-base font-semibold text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-3 text-sm font-bold text-[#1A1A1A] min-w-[32px] text-center">
                    {isOutOfStock ? 0 : quantity}
                  </span>
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => setQuantity((q) => Math.min(product.stockCount || 10, q + 1))}
                    className="px-3 py-2 sm:py-3 text-base font-semibold text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>

                {/* Wishlist toggle */}
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  title={inWishlist ? "In Wishlist" : "Add to Wishlist"}
                  className={`p-2.5 sm:p-3 rounded-[3px] border transition-colors flex items-center justify-center cursor-pointer ${
                    inWishlist
                      ? "border-[#E53E3E] text-[#C53030] bg-red-50"
                      : "border-gray-300 text-gray-700 hover:border-black"
                  }`}
                >
                  {inWishlist ? <FaHeart className="text-base sm:text-lg" /> : <FaRegHeart className="text-base sm:text-lg" />}
                </button>
              </div>

              {/* Add to Cart */}
              <Button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                variant={isOutOfStock ? "ghost" : "outlineDark"}
                size="lg"
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 sm:py-3 text-xs sm:text-sm ${isOutOfStock ? 'border border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed' : ''}`}
              >
                <HiOutlineShoppingBag className="text-base" /> {isOutOfStock ? "Out of Stock" : "Add To Cart"}
              </Button>

              {/* Buy Now */}
              <Button
                type="button"
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                variant="primary"
                size="lg"
                className={`flex-1 py-2.5 sm:py-3 text-xs sm:text-sm ${isOutOfStock ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                {isOutOfStock ? "Sold Out" : "Buy Now"}
              </Button>
            </div>

            {/* Reassurance Value Props */}
            <div className="pt-4 border-t border-gray-100 space-y-2.5 text-xs text-[#595D62]">
              <div className="flex items-center gap-2.5">
                <FaShippingFast className="text-[#C53030] text-base shrink-0" />
                <span>Free worldwide shipping on orders over $150</span>
              </div>
              <div className="flex items-center gap-2.5">
                <FaUndoAlt className="text-[#C53030] text-sm shrink-0" />
                <span>30 days free return & exchange guarantee</span>
              </div>
              <div className="flex items-center gap-2.5">
                <FaShieldAlt className="text-[#C53030] text-sm shrink-0" />
                <span>256-bit SSL encrypted safe checkout</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Info Section (Description, Additional Info, Reviews) */}
        <div className="mt-16 sm:mt-24 border-t border-gray-200 pt-10">
          <div className="flex gap-4 sm:gap-8 border-b border-gray-200 pb-3">
            {[
              { id: "description", label: "Product Description" },
              { id: "additional", label: "Additional Information" },
              { id: "reviews", label: `Reviews (${product.reviewCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`text-sm sm:text-base font-semibold pb-3 border-b-2 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "border-[#E53E3E] text-[#C53030]"
                    : "border-transparent text-[#595D62] hover:text-[#1A1A1A]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-6 text-sm text-[#595D62] leading-relaxed">
            {activeTab === "description" && (
              <div className="space-y-4 max-w-3xl">
                <p>{product.description}</p>
                <p>
                  Every piece in our collection is precision-crafted with ethically sourced fabrics.
                  Our Italian and Portuguese manufacturing partners adhere to strict environmental
                  and human rights standards, ensuring fashion that respects both artisan and wearer.
                </p>
              </div>
            )}

            {activeTab === "additional" && (
              <div className="max-w-2xl bg-gray-50 rounded-md p-6 border border-gray-100">
                <table className="w-full text-xs sm:text-sm">
                  <tbody className="divide-y divide-gray-200">
                    {product.additionalInfo ? (
                      Object.entries(product.additionalInfo).map(([key, value]) => (
                        <tr key={key}>
                          <td className="py-2.5 font-semibold text-[#1A1A1A] capitalize w-1/3">
                            {key.replace(/([A-Z])/g, " $1")}
                          </td>
                          <td className="py-2.5 text-[#595D62]">{value}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="py-2 font-medium">Material:</td>
                        <td>100% Sustainable Organic Textile</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "reviews" && (() => {
              const customProductReviews = (userReviews || [])
                .filter((r) => r.productId === product.id && (r.status || "approved") === "approved")
                .map((r) => ({
                  id: r.id,
                  reviewerName: r.reviewerName,
                  rating: r.rating,
                  comment: r.comment,
                  date: r.createdAt,
                }));

              const seedProductReviews = (product.reviews || [])
                .map((r, idx) => ({
                  ...r,
                  id: `seed-${product.id}-${idx}`,
                }))
                .filter(
                  (r) =>
                    !deletedReviewIds?.includes(r.id) &&
                    (reviewOverrides?.[r.id] || "approved") === "approved"
                );

              const visibleReviews = [...customProductReviews, ...seedProductReviews];

              const handleSubmitReview = (e) => {
                e.preventDefault();
                if (!reviewComment.trim()) return;
                addReview({
                  productId: product.id,
                  productTitle: product.title,
                  reviewerName: reviewName.trim() || user?.name || "Verified Buyer",
                  reviewerEmail: user?.email || "",
                  rating: reviewRating,
                  comment: reviewComment.trim(),
                });
                setReviewComment("");
                setReviewName("");
                setReviewRating(5);
                setReviewSubmitted(true);
                setTimeout(() => setReviewSubmitted(false), 3000);
              };

              return (
              <div className="max-w-3xl space-y-6">
                <div className="flex items-center gap-4 bg-gray-50 p-6 rounded-md">
                  <div>
                    <span className="text-4xl font-bold text-[#1A1A1A]">{product.rating}</span>
                    <span className="text-xs text-gray-500"> / 5.0</span>
                    <Rating value={product.rating} showCount={false} className="mt-1" />
                  </div>
                  <div className="border-l border-gray-200 pl-4 text-xs text-[#595D62]">
                    Based on {product.reviewCount + customProductReviews.length} verified customer ratings and reviews.
                  </div>
                </div>

                {/* Write a Review Form */}
                <form onSubmit={handleSubmitReview} className="bg-white border border-gray-200 rounded-md p-5 space-y-3">
                  <h4 className="text-sm font-bold text-[#1A1A1A]">Write a Customer Review</h4>
                  {reviewSubmitted && (
                    <p className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-2 rounded">
                      Thank you! Your review has been published.
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder={user?.name || "Your Name"}
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      className="text-xs p-2.5 border border-gray-200 rounded outline-none focus:border-[#1A1A1A]"
                    />
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="text-xs p-2.5 border border-gray-200 rounded outline-none focus:border-[#1A1A1A]"
                    >
                      <option value={5}>5 Stars - Excellent</option>
                      <option value={4}>4 Stars - Very Good</option>
                      <option value={3}>3 Stars - Average</option>
                      <option value={2}>2 Stars - Fair</option>
                      <option value={1}>1 Star - Poor</option>
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    required
                    placeholder="Share your thoughts on this product..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full text-xs p-2.5 border border-gray-200 rounded outline-none focus:border-[#1A1A1A]"
                  />
                  <Button type="submit" variant="primary" size="sm">
                    Submit Review
                  </Button>
                </form>

                <div className="space-y-4 divide-y divide-gray-100">
                  {visibleReviews.length > 0 ? (
                    visibleReviews.map((rev, index) => (
                      <div key={rev.id || index} className="pt-4">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-sm text-[#1A1A1A]">
                            {rev.reviewerName || "Verified Buyer"}
                          </span>
                          <span className="text-xs text-gray-400">
                            {rev.date ? new Date(rev.date).toLocaleDateString() : "Verified Purchase"}
                          </span>
                        </div>
                        <Rating value={rev.rating || 5} showCount={false} size="xs" className="mb-2" />
                        <p className="text-xs text-gray-600">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="pt-4 text-xs text-gray-500">
                      No approved reviews yet for this product. Be the first to share a review!
                    </p>
                  )}
                </div>
              </div>
              );
            })()}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 sm:mt-24 pt-12 border-t border-gray-200">
            <h3 className="text-2xl font-bold text-[#1A1A1A] mb-8 font-Jost uppercase">
              You May Also Like
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </Container>
    </>
  );
};

export default ProductDetails;
