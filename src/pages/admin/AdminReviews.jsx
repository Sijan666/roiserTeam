import React, { useState, useMemo } from "react";
import {
  FiStar,
  FiCheckCircle,
  FiEyeOff,
  FiTrash2,
  FiSearch,
  FiMessageSquare,
  FiCheck,
} from "react-icons/fi";
import { useCatalog } from "../../hooks/useCatalog";
import Rating from "../../components/common/Rating";

export const AdminReviews = () => {
  const {
    products,
    userReviews,
    reviewOverrides,
    deletedReviewIds,
    updateReviewStatus,
    deleteReview,
  } = useCatalog();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // 'all' | 'approved' | 'hidden'
  const [alertMessage, setAlertMessage] = useState(null);

  // Merge user-submitted reviews and catalog reviews with persistent moderation state
  const allReviews = useMemo(() => {
    const list = [...(userReviews || [])];

    if (Array.isArray(products)) {
      products.slice(0, 20).forEach((product) => {
        (product.reviews || []).forEach((r, idx) => {
          const seedId = `seed-${product.id}-${idx}`;
          if (deletedReviewIds?.includes(seedId)) return;

          list.push({
            id: seedId,
            productId: product.id,
            productTitle: product.title || "Product",
            reviewerName: r.reviewerName || "Verified Customer",
            reviewerEmail: r.reviewerEmail || "customer@roiser.com",
            rating: r.rating || 5,
            comment: r.comment || "High quality product, fast shipping!",
            status: reviewOverrides?.[seedId] || "approved",
            createdAt: r.date || new Date().toISOString(),
          });
        });
      });
    }

    return list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [userReviews, products, reviewOverrides, deletedReviewIds]);

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allReviews.filter((rev) => {
      const matchSearch =
        !q ||
        (rev.reviewerName || "").toLowerCase().includes(q) ||
        (rev.productTitle || "").toLowerCase().includes(q) ||
        (rev.comment || "").toLowerCase().includes(q);

      const matchStatus =
        filterStatus === "all" || (rev.status || "approved") === filterStatus;

      return matchSearch && matchStatus;
    });
  }, [allReviews, search, filterStatus]);

  const handleStatusChange = (reviewId, newStatus) => {
    updateReviewStatus(reviewId, newStatus);
    setAlertMessage(`Review marked as ${newStatus}!`);
    setTimeout(() => setAlertMessage(null), 3000);
  };

  const handleDelete = (reviewId) => {
    if (window.confirm("Are you sure you want to permanently delete this review?")) {
      deleteReview(reviewId);
      setAlertMessage("Review deleted successfully.");
      setTimeout(() => setAlertMessage(null), 3000);
    }
  };

  // Metrics
  const totalCount = allReviews.length;
  const approvedCount = allReviews.filter((r) => (r.status || "approved") === "approved").length;
  const hiddenCount = allReviews.filter((r) => r.status === "hidden").length;
  const avgRating = totalCount
    ? (allReviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / totalCount).toFixed(1)
    : "5.0";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Review &amp; Rating Moderation</h1>
          <p className="text-xs text-gray-500">
            Moderate customer feedback, approve ratings, and hide inappropriate or spam content.
          </p>
        </div>
      </div>

      {alertMessage && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-xs font-semibold text-green-700 border border-green-200">
          <FiCheck className="text-base" />
          <span>{alertMessage}</span>
        </div>
      )}

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Total Reviews
            </span>
            <div className="rounded-lg bg-red-50 p-2 text-[#C53030]">
              <FiMessageSquare className="text-lg" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">{totalCount}</p>
          <span className="text-xs text-gray-400">All submitted feedback</span>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Approved
            </span>
            <div className="rounded-lg bg-green-50 p-2 text-green-600">
              <FiCheckCircle className="text-lg" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">{approvedCount}</p>
          <span className="text-xs text-green-600">Visible on storefront</span>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Hidden / Flagged
            </span>
            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <FiEyeOff className="text-lg" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">{hiddenCount}</p>
          <span className="text-xs text-amber-600">Hidden from customers</span>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Average Rating
            </span>
            <div className="rounded-lg bg-yellow-50 p-2 text-yellow-600">
              <FiStar className="text-lg" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">{avgRating} / 5.0</p>
          <span className="text-xs text-gray-400">Storewide satisfaction</span>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <input
            type="text"
            placeholder="Search by reviewer, product, or comment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#E53E3E]"
          />
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
        </div>

        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {["all", "approved", "hidden"].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                filterStatus === status
                  ? "bg-[#C53030] text-white"
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Table */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        {filteredReviews.length > 0 ? (
          <div className="max-h-[calc(100vh-280px)] overflow-auto overscroll-contain">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 z-10 bg-[#F6F6F6] shadow-[0_1px_0_#E5E5E5]">
                <tr className="border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="sticky left-0 z-20 bg-[#F6F6F6] pb-3">Product</th>
                  <th className="pb-3">Reviewer</th>
                  <th className="pb-3">Rating</th>
                  <th className="pb-3">Comment</th>
                  <th className="pb-3">Status</th>
                  <th className="sticky right-0 z-20 bg-[#F6F6F6] pb-3 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredReviews.map((rev) => {
                  const isApproved = (rev.status || "approved") === "approved";
                  return (
                    <tr key={rev.id} className="hover:bg-gray-50">
                      <td className="sticky left-0 z-[1] max-w-[160px] bg-white py-3.5">
                        <p className="font-semibold text-gray-900 truncate" title={rev.productTitle}>
                          {rev.productTitle}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : "Recent"}
                        </p>
                      </td>
                      <td className="py-3.5">
                        <p className="font-medium text-gray-900">{rev.reviewerName}</p>
                        <p className="text-[10px] text-gray-400">{rev.reviewerEmail || "buyer"}</p>
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-1">
                          <Rating value={rev.rating} showCount={false} size="xs" />
                          <span className="font-bold text-gray-800 ml-1">({rev.rating})</span>
                        </div>
                      </td>
                      <td className="py-3.5 max-w-xs">
                        <p className="text-gray-600 line-clamp-2 text-xs" title={rev.comment}>
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isApproved
                              ? "bg-green-50 text-green-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {isApproved ? "Approved" : "Hidden"}
                        </span>
                      </td>
                      <td className="sticky right-0 z-[1] bg-white py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isApproved ? (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(rev.id, "hidden")}
                              className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700 hover:bg-amber-100"
                              title="Hide from Store"
                            >
                              <FiEyeOff className="text-xs" />
                              <span>Hide</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(rev.id, "approved")}
                              className="inline-flex items-center gap-1 rounded border border-green-200 bg-green-50 px-2 py-1 text-[11px] font-medium text-green-700 hover:bg-green-100"
                              title="Approve & Show"
                            >
                              <FiCheckCircle className="text-xs" />
                              <span>Approve</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDelete(rev.id)}
                            className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                            title="Delete"
                          >
                            <FiTrash2 className="text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-gray-500">
            <p className="text-sm">No reviews found matching filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};
