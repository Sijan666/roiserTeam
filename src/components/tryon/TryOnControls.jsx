import {
  FaArrowsAltV,
  FaCamera,
  FaCheckCircle,
  FaKey,
  FaMagic,
  FaMinus,
  FaPlus,
  FaRedo,
  FaSyncAlt,
  FaTimes,
} from "react-icons/fa";

export const TryOnHeader = ({
  productType,
  isBodyDetected,
  sideLabel,
  isMirrored,
  onToggleMirror,
  onFlipCamera,
  onOpenSettings,
  onClose,
}) => (
  <header className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6 bg-[#181818]">
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E53E3E]/20 text-[#E53E3E]">
        <FaCamera className="text-lg" />
      </div>
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <h2 id="virtual-try-on-title" className="text-base sm:text-lg font-bold">
            {productType === "watch" ? "Watch Virtual Try-On" : "Virtual Try-On (Live AR)"}
          </h2>
          {isBodyDetected && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-400">
              <FaCheckCircle className="text-[10px]" />
              {sideLabel || (productType === "watch" ? "Wrist Locked" : "Body Locked")}
            </span>
          )}
        </div>
        <p className="text-xs text-white/60 hidden sm:block">
          {productType === "watch"
            ? "Show your wrist to the camera. Flip your wrist to view the inner strap clasp."
            : "Stand back so your shoulders and chest are visible."}
        </p>
      </div>
    </div>

    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onOpenSettings}
        title="AI VTON API Settings"
        className="flex items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1.5 text-xs font-medium text-purple-300 hover:bg-purple-500/20 transition"
      >
        <FaKey className="text-[10px]" />
        <span className="hidden md:inline">AI Settings</span>
      </button>

      <button
        type="button"
        onClick={onToggleMirror}
        title="Mirror Camera"
        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
          isMirrored
            ? "border-[#E53E3E] bg-[#E53E3E]/10 text-white"
            : "border-white/20 text-white/70 hover:bg-white/10"
        }`}
      >
        Mirror {isMirrored ? "ON" : "OFF"}
      </button>

      <button
        type="button"
        onClick={onFlipCamera}
        title="Switch Camera"
        className="flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-white/90 hover:bg-white/10 transition"
      >
        <FaSyncAlt className="text-[11px]" />
        <span className="hidden sm:inline">Flip Camera</span>
      </button>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close modal"
        className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white transition"
      >
        <FaTimes className="text-lg" />
      </button>
    </div>
  </header>
);

export const TryOnToolbar = ({
  scaleMultiplier,
  yOffsetPercent,
  onDecreaseScale,
  onIncreaseScale,
  onCycleOffset,
  onReset,
}) => (
  <div className="absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-2 rounded-xl bg-black/65 backdrop-blur-md border border-white/10 p-1.5 text-xs text-white">
    <span className="text-[11px] text-white/60 px-2 font-medium">Fine Tune:</span>

    <button
      type="button"
      onClick={onDecreaseScale}
      title="Decrease size"
      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition active:scale-95"
    >
      <FaMinus className="text-[10px]" />
    </button>

    <span className="w-10 text-center font-mono font-semibold">
      {Math.round(scaleMultiplier * 100)}%
    </span>

    <button
      type="button"
      onClick={onIncreaseScale}
      title="Increase size"
      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition active:scale-95"
    >
      <FaPlus className="text-[10px]" />
    </button>

    <button
      type="button"
      onClick={onCycleOffset}
      title="Adjust position along wrist or body"
      className="flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2 py-1 transition active:scale-95"
    >
      <FaArrowsAltV className="text-[10px]" />
      <span>
        Pos {yOffsetPercent !== 0 ? `${yOffsetPercent > 0 ? "+" : ""}${yOffsetPercent}` : ""}
      </span>
    </button>

    {(scaleMultiplier !== 1.0 || yOffsetPercent !== 0) && (
      <button
        type="button"
        onClick={onReset}
        title="Reset adjustments"
        className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E53E3E]/20 text-[#E53E3E] hover:bg-[#E53E3E]/30 transition"
      >
        <FaRedo className="text-[10px]" />
      </button>
    )}
  </div>
);

export const TryOnFooter = ({
  productType,
  isBodyDetected,
  sideLabel,
  isLoading,
  isAiGenerating,
  errorMessage,
  onGenerateAiTryOn,
  onSnapshot,
  onClose,
}) => (
  <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#181818] px-4 py-3 sm:px-6">
    <div className="text-xs text-white/60">
      {isBodyDetected
        ? productType === "watch"
          ? `${sideLabel || "Wrist tracked"} — rotate your wrist to inspect front & back strap.`
          : `${sideLabel || "Body tracked"} — fit locked steadily.`
        : "Detecting alignment in camera..."}
    </div>

    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onGenerateAiTryOn}
        disabled={isLoading || isAiGenerating || Boolean(errorMessage)}
        title="Capture and preview fitted photo"
        className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg transition hover:from-purple-500 hover:to-indigo-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FaMagic className="text-amber-300" />
        <span>AI Real Fitting</span>
      </button>

      <button
        type="button"
        onClick={onSnapshot}
        disabled={isLoading || Boolean(errorMessage)}
        className="inline-flex items-center gap-2 rounded-lg bg-[#E53E3E] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg transition hover:bg-[#c53030] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E53E3E] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FaCamera />
        <span className="hidden sm:inline">Take Snapshot</span>
      </button>

      <button
        type="button"
        onClick={onClose}
        className="rounded-lg border border-white/20 px-4 py-2.5 text-xs sm:text-sm font-medium text-white/80 hover:bg-white/10 transition"
      >
        Close
      </button>
    </div>
  </footer>
);
