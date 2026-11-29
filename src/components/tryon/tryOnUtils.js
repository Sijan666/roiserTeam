export const POSE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

export const HAND_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export const shortestAngleDiff = (target, current) =>
  Math.atan2(Math.sin(target - current), Math.cos(target - current));

export const loadProductImage = (url) =>
  new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => {
      const fallbackImg = new Image();
      fallbackImg.onload = () => resolve(fallbackImg);
      fallbackImg.onerror = () => {
        console.warn("Virtual try-on: Product image failed to load.");
        resolve(null);
      };
      fallbackImg.src = url;
    };
    img.src = url;
  });

export const analyzeProductImage = (image) => {
  const fallback = {
    bounds: {
      x: 0,
      y: 0,
      width: image?.naturalWidth || 300,
      height: image?.naturalHeight || 400,
    },
    strapColor: { r: 165, g: 170, b: 178 },
  };
  if (!image) return fallback;

  try {
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth || image.width || 300;
    canvas.height = image.naturalHeight || image.height || 400;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return fallback;

    ctx.drawImage(image, 0, 0);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);

    let minX = canvas.width;
    let minY = canvas.height;
    let maxX = -1;
    let maxY = -1;
    let nonTransparentPixels = 0;

    for (let y = 0; y < canvas.height; y += 2) {
      for (let x = 0; x < canvas.width; x += 2) {
        if (data[(y * canvas.width + x) * 4 + 3] > 20) {
          nonTransparentPixels++;
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }

    if (nonTransparentPixels < 50 || maxX <= minX || maxY <= minY) {
      return {
        bounds: {
          x: Math.round(canvas.width * 0.05),
          y: Math.round(canvas.height * 0.05),
          width: Math.round(canvas.width * 0.9),
          height: Math.round(canvas.height * 0.9),
        },
        strapColor: fallback.strapColor,
      };
    }

    // Sample strap / dominant upper fabric color for backside rendering
    const sampleYStart = Math.round(minY + (maxY - minY) * 0.06);
    const sampleYEnd = Math.round(minY + (maxY - minY) * 0.16);
    const sampleXStart = Math.round(minX + (maxX - minX) * 0.4);
    const sampleXEnd = Math.round(minX + (maxX - minX) * 0.6);
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    let count = 0;

    for (let y = sampleYStart; y <= sampleYEnd; y += 2) {
      for (let x = sampleXStart; x <= sampleXEnd; x += 2) {
        const idx = (y * canvas.width + x) * 4;
        if (data[idx + 3] > 80) {
          rSum += data[idx];
          gSum += data[idx + 1];
          bSum += data[idx + 2];
          count++;
        }
      }
    }

    const strapColor =
      count > 10
        ? {
            r: Math.round(rSum / count),
            g: Math.round(gSum / count),
            b: Math.round(bSum / count),
          }
        : fallback.strapColor;

    const paddingX = Math.round((maxX - minX) * 0.02);
    const paddingY = Math.round((maxY - minY) * 0.02);
    const x = Math.max(0, minX - paddingX);
    const y = Math.max(0, minY - paddingY);
    const right = Math.min(canvas.width, maxX + paddingX + 1);
    const bottom = Math.min(canvas.height, maxY + paddingY + 1);

    return {
      bounds: {
        x,
        y,
        width: Math.max(10, right - x),
        height: Math.max(10, bottom - y),
      },
      strapColor,
    };
  } catch {
    return fallback;
  }
};

export const getInitializationError = (error) => {
  if (error?.name === "NotAllowedError" || error?.name === "PermissionDeniedError") {
    return "Camera access was denied. Please allow camera permissions in your browser.";
  }
  if (error?.name === "NotFoundError" || error?.name === "DevicesNotFoundError") {
    return "No camera device found on this system.";
  }
  if (error?.name === "NotReadableError" || error?.name === "TrackStartError") {
    return "The camera is currently in use by another application or tab.";
  }
  return error instanceof Error ? error.message : "Failed to initialize Virtual Try-On.";
};
