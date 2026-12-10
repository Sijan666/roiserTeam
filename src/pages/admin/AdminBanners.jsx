import React, { useState } from "react";
import { FiSliders, FiCheck, FiRotateCcw, FiEye, FiVolume2, FiImage } from "react-icons/fi";
import { useBanners } from "../../hooks/useBanners";

export const AdminBanners = () => {
  const { banners, updateBanners, resetBanners } = useBanners();
  const [successMessage, setSuccessMessage] = useState(null);

  // Announcement bar state
  const [announcementText, setAnnouncementText] = useState(banners.announcement?.text || "");
  const [saleBtnText, setSaleBtnText] = useState(banners.announcement?.saleButtonText || "");
  const [isAnnouncementEnabled, setIsAnnouncementEnabled] = useState(
    banners.announcement?.isEnabled !== false
  );

  // Hero banner state
  const [heroBadge, setHeroBadge] = useState(banners.heroBanner?.badge || "");
  const [heroHeading, setHeroHeading] = useState(banners.heroBanner?.heading || "");
  const [heroSubheading, setHeroSubheading] = useState(banners.heroBanner?.subheading || "");
  const [heroBtnText, setHeroBtnText] = useState(banners.heroBanner?.primaryButtonText || "");

  const handleSaveAnnouncement = (e) => {
    e.preventDefault();
    updateBanners("announcement", {
      text: announcementText,
      saleButtonText: saleBtnText,
      isEnabled: isAnnouncementEnabled,
    });
    setSuccessMessage("Top announcement bar updated successfully!");
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleSaveHero = (e) => {
    e.preventDefault();
    updateBanners("heroBanner", {
      badge: heroBadge,
      heading: heroHeading,
      subheading: heroSubheading,
      primaryButtonText: heroBtnText,
    });
    setSuccessMessage("Homepage Hero Banner updated successfully!");
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleResetDefaults = () => {
    if (window.confirm("Reset all banners and notices back to default content?")) {
      resetBanners();
      setAnnouncementText("Free worldwide shipping on all orders over $150");
      setSaleBtnText("Get 30% off today");
      setIsAnnouncementEnabled(true);
      setHeroBadge("The new season");
      setHeroHeading("A little more refined.");
      setHeroSubheading("Thoughtful tailoring, tactile fabrics, and an edit made for real life.");
      setHeroBtnText("Explore Shop");
      setSuccessMessage("All banners reset to defaults!");
      setTimeout(() => setSuccessMessage(null), 3000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Banners & Notices Control</h1>
          <p className="text-xs text-gray-500">
            Customize top promotional announcements, discount ribbons, and homepage hero texts.
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetDefaults}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs hover:bg-gray-50"
        >
          <FiRotateCcw className="text-xs" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {successMessage && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-xs font-semibold text-green-700 border border-green-200">
          <FiCheck className="text-base" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Grid of Editors */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Top Header Announcement Control */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
            <div className="rounded-md bg-red-50 p-2 text-[#C53030]">
              <FiVolume2 className="text-lg" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Top Header Announcement Bar</h2>
              <p className="text-xs text-gray-500">The red marquee / promo bar at the top of the site</p>
            </div>
          </div>

          <form onSubmit={handleSaveAnnouncement} className="mt-5 space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700">Notice Text</label>
              <input
                type="text"
                required
                value={announcementText}
                onChange={(e) => setAnnouncementText(e.target.value)}
                className="mt-1 w-full rounded border border-gray-300 p-2.5 text-xs outline-none focus:border-[#E53E3E]"
                placeholder="e.g. Free shipping over $150"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700">Navigation Sale Button Label</label>
              <input
                type="text"
                value={saleBtnText}
                onChange={(e) => setSaleBtnText(e.target.value)}
                className="mt-1 w-full rounded border border-gray-300 p-2.5 text-xs outline-none focus:border-[#E53E3E]"
                placeholder="e.g. Get 30% off today"
              />
            </div>

            <label className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2.5 cursor-pointer">
              <span className="font-semibold text-gray-700">Show Top Promo Notice</span>
              <input
                type="checkbox"
                checked={isAnnouncementEnabled}
                onChange={(e) => setIsAnnouncementEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#E53E3E]"
              />
            </label>

            {/* Live Preview Box */}
            <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Live Preview
              </span>
              <div className="mt-1 flex items-center justify-between rounded bg-[#C53030] px-3 py-1.5 text-[11px] text-white">
                <span className="truncate">{announcementText || "Announcement text here"}</span>
                <span className="rounded bg-white/20 px-2 py-0.5 text-[10px] font-bold">
                  {saleBtnText}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-lg bg-[#C53030] py-2.5 text-xs font-semibold text-white transition hover:bg-[#C93232]"
            >
              Save Top Notice
            </button>
          </form>
        </div>

        {/* Homepage Hero Banner Control */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
            <div className="rounded-md bg-blue-50 p-2 text-blue-600">
              <FiImage className="text-lg" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Homepage Main Hero Tile</h2>
              <p className="text-xs text-gray-500">Main hero heading & catchphrase on home</p>
            </div>
          </div>

          <form onSubmit={handleSaveHero} className="mt-5 space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700">Tag / Badge</label>
              <input
                type="text"
                required
                value={heroBadge}
                onChange={(e) => setHeroBadge(e.target.value)}
                className="mt-1 w-full rounded border border-gray-300 p-2.5 text-xs outline-none focus:border-[#E53E3E]"
                placeholder="e.g. The new season"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700">Main Headline</label>
              <input
                type="text"
                required
                value={heroHeading}
                onChange={(e) => setHeroHeading(e.target.value)}
                className="mt-1 w-full rounded border border-gray-300 p-2.5 text-xs outline-none focus:border-[#E53E3E]"
                placeholder="e.g. A little more refined."
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700">Subheading Description</label>
              <textarea
                rows={2}
                value={heroSubheading}
                onChange={(e) => setHeroSubheading(e.target.value)}
                className="mt-1 w-full rounded border border-gray-300 p-2.5 text-xs outline-none focus:border-[#E53E3E]"
                placeholder="Thoughtful tailoring, tactile fabrics..."
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700">Primary Button Text</label>
              <input
                type="text"
                value={heroBtnText}
                onChange={(e) => setHeroBtnText(e.target.value)}
                className="mt-1 w-full rounded border border-gray-300 p-2.5 text-xs outline-none focus:border-[#E53E3E]"
                placeholder="e.g. Explore Shop"
              />
            </div>

            {/* Live Preview Box */}
            <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Hero Preview
              </span>
              <div className="mt-1 rounded-lg bg-linear-to-br from-[#E53E3E] to-[#C42B2B] p-4 text-white">
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold">
                  {heroBadge}
                </span>
                <p className="mt-2 font-serif text-lg font-bold leading-tight">{heroHeading}</p>
                <p className="mt-1 text-[11px] text-white/90 line-clamp-2">{heroSubheading}</p>
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-lg bg-[#C53030] py-2.5 text-xs font-semibold text-white transition hover:bg-[#C93232]"
            >
              Save Hero Banner
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
