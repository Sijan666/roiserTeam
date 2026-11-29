import {
  FaArrowLeft,
  FaCheckCircle,
  FaDownload,
  FaExclamationTriangle,
  FaMagic,
  FaTimes,
} from "react-icons/fa";

export const TryOnOverlays = ({
  productType,
  isLoading,
  loadingStatus,
  errorMessage,
  isBodyDetected,
  hasSnapshotSaved,
  aiResultImage,
  isAiGenerating,
  aiStatusText,
  showKeyModal,
  fashnApiKey,
  onChangeApiKey,
  onCloseKeyModal,
  onCloseAiResult,
  onRetry,
}) => (
  <>
    {aiResultImage && (
      <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/95 p-4 animate-fadeIn">
        <div className="relative max-h-[82%] max-w-full overflow-hidden rounded-xl border border-white/20 shadow-2xl">
          <img
            src={aiResultImage}
            alt="Virtual Try-On Snapshot"
            className="max-h-[75vh] w-auto object-contain"
          />
          <div className="absolute top-3 left-3 rounded-full bg-black/70 backdrop-blur px-3 py-1 text-xs font-semibold text-emerald-400 flex items-center gap-1.5 border border-emerald-500/30">
            <FaCheckCircle className="text-[11px]" /> Try-On Preview Ready
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <a
            href={aiResultImage}
            download={`roiser-tryon-${Date.now()}.png`}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg transition"
          >
            <FaDownload />
            <span>Download Photo</span>
          </a>
          <button
            type="button"
            onClick={onCloseAiResult}
            className="inline-flex items-center gap-2 rounded-lg bg-white/20 hover:bg-white/30 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition"
          >
            <FaArrowLeft />
            <span>Back to Live Camera</span>
          </button>
        </div>
      </div>
    )}

    {isAiGenerating && (
      <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/85 backdrop-blur-md">
        <div className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 h-full w-full animate-ping rounded-full bg-purple-500/30" />
          <span className="h-12 w-12 animate-spin rounded-full border-4 border-purple-500/30 border-t-purple-500" />
          <FaMagic className="absolute text-purple-400 text-lg" />
        </div>
        <p className="text-base font-semibold text-white max-w-sm text-center">{aiStatusText}</p>
      </div>
    )}

    {showKeyModal && (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-2xl bg-[#1e1e1e] p-6 text-white shadow-2xl border border-white/20">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h3 className="font-bold flex items-center gap-2 text-purple-400">
              <FaMagic /> AI VTON Settings
            </h3>
            <button
              type="button"
              onClick={onCloseKeyModal}
              className="text-white/60 hover:text-white"
            >
              <FaTimes />
            </button>
          </div>
          <div className="my-4 space-y-3 text-xs sm:text-sm text-white/80">
            <p>
              For cloud generative neural fitting, enter your <strong>Fashn.ai</strong> API key below.
            </p>
            <div>
              <label className="block mb-1 font-medium text-white/90">
                Fashn.ai API Key (Optional):
              </label>
              <input
                type="password"
                value={fashnApiKey}
                onChange={(e) => onChangeApiKey(e.target.value)}
                placeholder="fa-live-..."
                className="w-full rounded-lg bg-black/60 border border-white/20 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-white/50">
              * Without an API key, instant high-resolution live AR snapshot preview is used.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCloseKeyModal}
              className="rounded-lg bg-purple-600 hover:bg-purple-700 px-4 py-2 text-xs font-semibold text-white transition"
            >
              Save & Close
            </button>
          </div>
        </div>
      </div>
    )}

    {isLoading && !errorMessage && (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/80 backdrop-blur-sm z-20">
        <span className="h-12 w-12 animate-spin rounded-full border-4 border-[#E53E3E]/30 border-t-[#E53E3E]" />
        <p className="text-sm font-medium text-white/90 text-center max-w-xs">{loadingStatus}</p>
      </div>
    )}

    {errorMessage && (
      <div
        role="alert"
        className="absolute inset-x-4 bottom-6 sm:bottom-8 mx-auto max-w-md rounded-xl bg-red-950/95 border border-red-500/40 p-4 text-center text-sm text-red-100 shadow-xl z-30"
      >
        <div className="flex items-center justify-center gap-2 text-red-400 font-semibold mb-1">
          <FaExclamationTriangle />
          <span>Notice</span>
        </div>
        <p>{errorMessage}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-md bg-white/10 hover:bg-white/20 px-4 py-1.5 text-xs font-semibold text-white transition"
        >
          Retry
        </button>
      </div>
    )}

    {!isLoading && !errorMessage && !isBodyDetected && (
      <div className="absolute top-4 inset-x-4 mx-auto max-w-md rounded-lg bg-black/75 backdrop-blur border border-white/10 px-4 py-2.5 text-center text-xs sm:text-sm text-white/90 shadow-lg z-10 animate-pulse">
        {productType === "watch"
          ? "Hold your hand and wrist in front of the camera to fit the watch."
          : "Stand back so your shoulders and chest are visible to position the outfit."}
      </div>
    )}

    {hasSnapshotSaved && (
      <div className="absolute top-4 inset-x-4 mx-auto max-w-xs rounded-lg bg-emerald-600/90 text-white px-4 py-2 text-center text-xs font-semibold shadow-lg z-30 flex items-center justify-center gap-2">
        <FaCheckCircle /> Snapshot saved successfully!
      </div>
    )}
  </>
);
