import { useCallback, useEffect, useRef, useState } from "react";
import { HandLandmarker, PoseLandmarker } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import { TryOnFooter, TryOnHeader, TryOnToolbar } from "./tryon/TryOnControls";
import { TryOnOverlays } from "./tryon/TryOnOverlays";
import {
  createInitialTrackers,
  renderGarmentOverlay,
  renderWatchOverlay,
  updateGarmentTracker,
  updateWatchTracker,
} from "./tryon/tryOnRenderers";
import {
  analyzeProductImage,
  getInitializationError,
  HAND_MODEL_URL,
  loadProductImage,
  POSE_MODEL_URL,
} from "./tryon/tryOnUtils";

const MAX_LOST_FRAMES = 5;

const VirtualTryOnModal = ({
  isOpen,
  onClose,
  dressImageUrl,
  productType = "garment",
}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const landmarkerRef = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadingStatus, setLoadingStatus] = useState("Starting camera...");
  const [isBodyDetected, setIsBodyDetected] = useState(false);
  const [sideLabel, setSideLabel] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [facingMode, setFacingMode] = useState("user");
  const [retryCount, setRetryCount] = useState(0);

  const [scaleMultiplier, setScaleMultiplier] = useState(1.0);
  const [yOffsetPercent, setYOffsetPercent] = useState(0);
  const [isMirrored, setIsMirrored] = useState(true);
  const [hasSnapshotSaved, setHasSnapshotSaved] = useState(false);

  const scaleRef = useRef(scaleMultiplier);
  const offsetRef = useRef(yOffsetPercent);
  const mirroredRef = useRef(isMirrored);
  const productTypeRef = useRef(productType);

  useEffect(() => {
    scaleRef.current = scaleMultiplier;
  }, [scaleMultiplier]);

  useEffect(() => {
    offsetRef.current = yOffsetPercent;
  }, [yOffsetPercent]);

  useEffect(() => {
    mirroredRef.current = isMirrored;
  }, [isMirrored]);

  useEffect(() => {
    productTypeRef.current = productType;
  }, [productType]);

  const [aiResultImage, setAiResultImage] = useState(null);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiStatusText, setAiStatusText] = useState("");
  const [fashnApiKey, setFashnApiKey] = useState(
    () => localStorage.getItem("fashn_vton_api_key") || ""
  );
  const [showKeyModal, setShowKeyModal] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (landmarkerRef.current) {
      try {
        landmarkerRef.current.close();
      } catch {
        // ignore cleanup error
      }
      landmarkerRef.current = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    stopCamera();
    onClose();
  }, [onClose, stopCamera]);

  useEffect(() => {
    if (!isOpen) return undefined;

    let cancelled = false;
    let animationFrameId = 0;

    setIsLoading(true);
    setLoadingStatus(
      productType === "watch"
        ? "Initializing camera and precision wrist tracker..."
        : "Initializing camera and body tracker..."
    );
    setIsBodyDetected(false);
    setSideLabel("");
    setErrorMessage("");

    const initialize = async () => {
      try {
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: {
              facingMode: { ideal: facingMode },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: true,
          });
        }

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) throw new Error("Camera preview element is unavailable.");

        video.srcObject = stream;
        await new Promise((resolve) => {
          video.onloadedmetadata = () => {
            video.play().then(resolve).catch(resolve);
          };
        });

        if (cancelled) return;

        setLoadingStatus("Loading product image...");
        const productImage = await loadProductImage(dressImageUrl);
        const { bounds: productBounds, strapColor } = analyzeProductImage(productImage);

        setLoadingStatus(
          productType === "watch"
            ? "Activating 3D Hand & Wrist AI model..."
            : "Activating 3D Body Pose AI model..."
        );
        const wasmFileset = { wasmLoaderPath, wasmBinaryPath };

        const createLandmarker = async (useGpu) => {
          const baseOptions = {
            modelAssetPath: productType === "watch" ? HAND_MODEL_URL : POSE_MODEL_URL,
            ...(useGpu ? { delegate: "GPU" } : {}),
          };
          if (productType === "watch") {
            return HandLandmarker.createFromOptions(wasmFileset, {
              baseOptions,
              runningMode: "VIDEO",
              numHands: 1,
              minHandDetectionConfidence: 0.55,
              minHandPresenceConfidence: 0.55,
              minTrackingConfidence: 0.6,
            });
          }
          return PoseLandmarker.createFromOptions(wasmFileset, {
            baseOptions,
            runningMode: "VIDEO",
            numPoses: 1,
          });
        };

        const landmarker = await createLandmarker(true).catch(() => createLandmarker(false));

        if (cancelled) {
          landmarker.close();
          return;
        }

        landmarkerRef.current = landmarker;
        setIsLoading(false);

        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!canvas || !context) return;

        let lastVideoTime = -1;
        let lastDetectedState = false;
        let lastSideText = "";
        const tracker = createInitialTrackers();

        const syncDetectionState = (detected, label) => {
          if (detected !== lastDetectedState) {
            lastDetectedState = detected;
            setIsBodyDetected(detected);
          }
          if (label !== lastSideText) {
            lastSideText = label;
            setSideLabel(label);
          }
        };

        const renderFrame = () => {
          if (cancelled) return;

          try {
            if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
              const videoW = video.videoWidth || 640;
              const videoH = video.videoHeight || 480;

              if (canvas.width !== videoW || canvas.height !== videoH) {
                canvas.width = videoW;
                canvas.height = videoH;
              }

              const mirror = mirroredRef.current;
              context.save();
              if (mirror) {
                context.translate(canvas.width, 0);
                context.scale(-1, 1);
              }
              context.drawImage(video, 0, 0, canvas.width, canvas.height);
              context.restore();

              const getX = (p) => (mirror ? (1 - p.x) * canvas.width : p.x * canvas.width);
              const getY = (p) => p.y * canvas.height;

              if (video.currentTime !== lastVideoTime && landmarkerRef.current) {
                lastVideoTime = video.currentTime;
                const results = landmarkerRef.current.detectForVideo(video, performance.now());

                if (productTypeRef.current === "watch") {
                  const hand = results.landmarks?.[0];
                  const handedness = results.handednesses?.[0]?.[0]?.categoryName;

                  if (hand && productImage) {
                    const label = updateWatchTracker(
                      tracker,
                      hand,
                      handedness,
                      videoW,
                      videoH,
                      getX,
                      getY
                    );
                    syncDetectionState(true, label);
                  } else {
                    tracker.lostFrames += 1;
                    if (tracker.lostFrames > MAX_LOST_FRAMES) {
                      tracker.watch.locked = false;
                      syncDetectionState(false, "");
                    }
                  }
                } else {
                  const pose = results.landmarks?.[0];
                  const label =
                    pose && productImage
                      ? updateGarmentTracker(tracker, pose, mirror, getX, getY)
                      : null;

                  if (label) {
                    syncDetectionState(true, label);
                  } else {
                    tracker.lostFrames += 1;
                    if (tracker.lostFrames > MAX_LOST_FRAMES) {
                      tracker.garment.locked = false;
                      syncDetectionState(false, "");
                    }
                  }
                }
              }

              if (productTypeRef.current === "watch") {
                renderWatchOverlay(
                  context,
                  tracker,
                  productImage,
                  productBounds,
                  strapColor,
                  scaleRef.current,
                  offsetRef.current
                );
              } else {
                renderGarmentOverlay(
                  context,
                  tracker,
                  productImage,
                  productBounds,
                  strapColor,
                  scaleRef.current,
                  offsetRef.current
                );
              }
            }
          } catch (renderErr) {
            console.error("Try-on render loop error:", renderErr);
          }

          animationFrameId = requestAnimationFrame(renderFrame);
        };

        animationFrameId = requestAnimationFrame(renderFrame);
      } catch (err) {
        stopCamera();
        if (!cancelled) {
          setErrorMessage(getInitializationError(err));
          setIsLoading(false);
        }
      }
    };

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMessage("Camera access requires a secure connection (HTTPS) and a supported browser.");
      setIsLoading(false);
    } else {
      initialize();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(animationFrameId);
      stopCamera();
    };
  }, [dressImageUrl, isOpen, facingMode, productType, retryCount, stopCamera]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleClose, isOpen]);

  const captureRawUserPhoto = () => {
    const video = videoRef.current;
    if (!video) return null;
    const offscreen = document.createElement("canvas");
    offscreen.width = video.videoWidth || 640;
    offscreen.height = video.videoHeight || 480;
    const ctx = offscreen.getContext("2d");
    if (!ctx) return null;
    if (mirroredRef.current) {
      ctx.translate(offscreen.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, offscreen.width, offscreen.height);
    return offscreen.toDataURL("image/jpeg", 0.92);
  };

  const handleGenerateAiTryOn = async () => {
    const userPhoto = captureRawUserPhoto();
    if (!userPhoto) {
      setErrorMessage("Could not capture photo from camera.");
      return;
    }

    setIsAiGenerating(true);
    setAiStatusText("Preparing high-resolution fitting...");

    try {
      if (fashnApiKey && fashnApiKey.trim()) {
        setAiStatusText("Sending to AI VTON neural model...");
        const runRes = await fetch("https://api.fashn.ai/v1/run", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${fashnApiKey.trim()}`,
          },
          body: JSON.stringify({
            model_image: userPhoto,
            garment_image: dressImageUrl,
            category: productType === "watch" ? "accessories" : "tops",
            mode: "balanced",
            nsfw_filter: true,
          }),
        });

        const runData = await runRes.json();
        if (!runRes.ok || !runData.id) {
          throw new Error(runData.error?.message || "AI API processing error.");
        }

        const predictionId = runData.id;
        setAiStatusText("AI is fitting product to your photo (5-10s)...");

        let pollCount = 0;
        const checkStatus = async () => {
          if (pollCount > 30) throw new Error("Request timed out. Please retry.");
          pollCount++;
          const statusRes = await fetch(`https://api.fashn.ai/v1/status/${predictionId}`, {
            headers: { Authorization: `Bearer ${fashnApiKey.trim()}` },
          });
          const statusData = await statusRes.json();
          if (statusData.status === "completed" && statusData.output?.[0]) {
            setAiResultImage(statusData.output[0]);
            setIsAiGenerating(false);
          } else if (statusData.status === "failed") {
            throw new Error(statusData.error || "AI processing failed.");
          } else {
            setTimeout(checkStatus, 2000);
          }
        };
        setTimeout(checkStatus, 2000);
      } else {
        setAiStatusText("Rendering snapshot preview...");
        await new Promise((resolve) => setTimeout(resolve, 600));
        const canvas = canvasRef.current;
        if (!canvas) throw new Error("Preview canvas unavailable.");
        setAiResultImage(canvas.toDataURL("image/png"));
        setIsAiGenerating(false);
      }
    } catch (err) {
      setIsAiGenerating(false);
      setErrorMessage(
        err instanceof Error ? err.message : "Virtual Try-On generation could not be completed."
      );
    }
  };

  const handleSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setErrorMessage("Could not save snapshot. Please try again.");
            return;
          }
          const downloadUrl = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = downloadUrl;
          link.download = `roiser-tryon-${Date.now()}.png`;
          link.click();
          setHasSnapshotSaved(true);
          setTimeout(() => {
            URL.revokeObjectURL(downloadUrl);
            setHasSnapshotSaved(false);
          }, 3500);
        },
        "image/png",
        0.95
      );
    } catch {
      setErrorMessage("Direct image download blocked by browser security. Please take a screenshot.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-2 sm:p-4 backdrop-blur-sm animate-fadeIn">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="virtual-try-on-title"
        className="relative flex h-full max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#121212] text-white shadow-2xl border border-white/10"
      >
        <TryOnHeader
          productType={productType}
          isBodyDetected={isBodyDetected}
          sideLabel={sideLabel}
          isMirrored={isMirrored}
          onToggleMirror={() => setIsMirrored((prev) => !prev)}
          onFlipCamera={() => setFacingMode((prev) => (prev === "user" ? "environment" : "user"))}
          onOpenSettings={() => setShowKeyModal(true)}
          onClose={handleClose}
        />

        <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black overflow-hidden select-none">
          <video ref={videoRef} autoPlay muted playsInline className="hidden" />
          <canvas
            ref={canvasRef}
            aria-label="Virtual try-on camera preview"
            className="max-h-full max-w-full object-contain"
          />

          <TryOnOverlays
            productType={productType}
            isLoading={isLoading}
            loadingStatus={loadingStatus}
            errorMessage={errorMessage}
            isBodyDetected={isBodyDetected}
            hasSnapshotSaved={hasSnapshotSaved}
            aiResultImage={aiResultImage}
            isAiGenerating={isAiGenerating}
            aiStatusText={aiStatusText}
            showKeyModal={showKeyModal}
            fashnApiKey={fashnApiKey}
            onChangeApiKey={(val) => {
              setFashnApiKey(val);
              localStorage.setItem("fashn_vton_api_key", val);
            }}
            onCloseKeyModal={() => setShowKeyModal(false)}
            onCloseAiResult={() => setAiResultImage(null)}
            onRetry={() => {
              setErrorMessage("");
              setIsLoading(true);
              setRetryCount((prev) => prev + 1);
            }}
          />

          {!isLoading && !errorMessage && (
            <TryOnToolbar
              scaleMultiplier={scaleMultiplier}
              yOffsetPercent={yOffsetPercent}
              onDecreaseScale={() =>
                setScaleMultiplier((prev) => Math.max(0.6, +(prev - 0.08).toFixed(2)))
              }
              onIncreaseScale={() =>
                setScaleMultiplier((prev) => Math.min(1.8, +(prev + 0.08).toFixed(2)))
              }
              onCycleOffset={() => setYOffsetPercent((prev) => (prev >= 20 ? -20 : prev + 5))}
              onReset={() => {
                setScaleMultiplier(1.0);
                setYOffsetPercent(0);
              }}
            />
          )}
        </div>

        <TryOnFooter
          productType={productType}
          isBodyDetected={isBodyDetected}
          sideLabel={sideLabel}
          isLoading={isLoading}
          isAiGenerating={isAiGenerating}
          errorMessage={errorMessage}
          onGenerateAiTryOn={handleGenerateAiTryOn}
          onSnapshot={handleSnapshot}
          onClose={handleClose}
        />
      </section>
    </div>
  );
};

export default VirtualTryOnModal;
