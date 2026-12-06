import { bitmapToMatrix, EYES, MATRIX, smootherstep } from "./pipMath";

export const drawLED = (canvas, previous, current, progress, { glow = false, color = "rgb(246,244,236)", gaze = 0 } = {}) => {
  if (!canvas) return;
  const context = canvas.getContext("2d");
  const ratio = window.devicePixelRatio || 1;
  const width = 164;
  const height = 124;
  if (canvas.width !== width * ratio || canvas.height !== height * ratio) {
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  const mix = smootherstep(progress);
  const from = bitmapToMatrix(EYES[previous] || EYES.idle);
  const to = bitmapToMatrix(EYES[current] || EYES.idle);
  const xOffset = (width - (MATRIX.columns - 1) * MATRIX.pitch) / 2;
  const yOffset = (height - (MATRIX.rows - 1) * MATRIX.pitch) / 2;
  context.fillStyle = color;
  context.shadowBlur = glow ? 4 : 0;
  context.shadowColor = glow ? "rgb(220,255,236)" : "transparent";
  for (let index = 0; index < to.length; index += 1) {
    const wasOn = from[index];
    const isOn = to[index];
    const threshold = ((index * 37) % 97) / 97;
    const visible = wasOn === isOn ? isOn : isOn ? mix > threshold : mix < threshold;
    if (visible) {
      const row = Math.floor(index / MATRIX.columns);
      const column = index % MATRIX.columns;
      context.beginPath();
      const eyeShift = (column >= 10 ? 1 : -1) * gaze * 2;
      context.arc(xOffset + column * MATRIX.pitch + eyeShift, yOffset + row * MATRIX.pitch, glow ? MATRIX.glowRadius : MATRIX.radius, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.shadowBlur = 0;
};
