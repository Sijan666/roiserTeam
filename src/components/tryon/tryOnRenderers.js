import { shortestAngleDiff } from "./tryOnUtils";

export const createInitialTrackers = () => ({
  lostFrames: 0,
  watch: {
    locked: false,
    x: 0,
    y: 0,
    angle: 0,
    wristSpan: 0,
    tiltScale: 1,
    isBackOfHand: true,
  },
  garment: {
    locked: false,
    centerX: 0,
    centerY: 0,
    shoulderWidth: 0,
    torsoHeight: 0,
    angle: 0,
    tiltScale: 1,
    isFrontFacing: true,
  },
});

const drawWatchBackside = (ctx, strapWidthAlongArm, wristSpan, strapColor) => {
  const { r, g, b } = strapColor;
  const dark = `rgb(${Math.max(0, r - 45)}, ${Math.max(0, g - 45)}, ${Math.max(0, b - 45)})`;
  const mid = `rgb(${r}, ${g}, ${b})`;
  const light = `rgb(${Math.min(255, r + 40)}, ${Math.min(255, g + 40)}, ${Math.min(255, b + 40)})`;

  const halfArm = strapWidthAlongArm / 2;
  const halfWrist = wristSpan / 2;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-halfArm, -halfWrist, strapWidthAlongArm, wristSpan, strapWidthAlongArm * 0.16);
  ctx.clip();

  const grad = ctx.createLinearGradient(0, -halfWrist, 0, halfWrist);
  grad.addColorStop(0, "rgba(15,15,18,0.95)");
  grad.addColorStop(0.14, dark);
  grad.addColorStop(0.5, mid);
  grad.addColorStop(0.86, dark);
  grad.addColorStop(1, "rgba(15,15,18,0.95)");

  ctx.fillStyle = grad;
  ctx.fillRect(-halfArm, -halfWrist, strapWidthAlongArm, wristSpan);

  ctx.strokeStyle = "rgba(0, 0, 0, 0.22)";
  ctx.lineWidth = Math.max(1, strapWidthAlongArm * 0.03);
  for (let i = 1; i < 6; i++) {
    const y = -halfWrist + (wristSpan * i) / 6;
    ctx.beginPath();
    ctx.moveTo(-halfArm, y);
    ctx.lineTo(halfArm, y);
    ctx.stroke();
  }

  const claspH = wristSpan * 0.34;
  const claspW = strapWidthAlongArm * 1.02;
  const claspGrad = ctx.createLinearGradient(-claspW / 2, -claspH / 2, claspW / 2, claspH / 2);
  claspGrad.addColorStop(0, dark);
  claspGrad.addColorStop(0.45, light);
  claspGrad.addColorStop(0.55, mid);
  claspGrad.addColorStop(1, dark);

  ctx.fillStyle = claspGrad;
  ctx.beginPath();
  ctx.roundRect(-claspW / 2, -claspH / 2, claspW, claspH, 4);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.moveTo(-claspW / 2, 0);
  ctx.lineTo(claspW / 2, 0);
  ctx.stroke();
  ctx.restore();
};

export const updateWatchTracker = (tracker, hand, handedness, videoW, videoH, getX, getY) => {
  const w = tracker.watch;
  const lmWrist = hand[0];
  const lmIndex = hand[5];
  const lmMiddle = hand[9];
  const lmPinky = hand[17];

  const wx = getX(lmWrist);
  const wy = getY(lmWrist);
  const mx = getX(lmMiddle);
  const my = getY(lmMiddle);
  const ix = getX(lmIndex);
  const iy = getY(lmIndex);
  const px = getX(lmPinky);
  const py = getY(lmPinky);

  const hx = mx - wx;
  const hy = my - wy;
  const handLen = Math.max(25, Math.hypot(hx, hy));
  const ux = hx / handLen;
  const uy = hy / handLen;

  const rawTargetX = wx - ux * handLen * 0.22;
  const rawTargetY = wy - uy * handLen * 0.22;
  const rawAngle = Math.atan2(hy, hx);

  const knuckleSpan = Math.hypot(ix - px, iy - py);
  const rawWristSpan = Math.max(knuckleSpan * 0.88, handLen * 0.56);
  const aspectTilt = Math.min(1, Math.max(0.45, knuckleSpan / (handLen * 0.72)));

  const rawV1x = (lmIndex.x - lmWrist.x) * videoW;
  const rawV1y = (lmIndex.y - lmWrist.y) * videoH;
  const rawV2x = (lmPinky.x - lmWrist.x) * videoW;
  const rawV2y = (lmPinky.y - lmWrist.y) * videoH;
  const crossZ = rawV1x * rawV2y - rawV1y * rawV2x;
  const isBackOfHand = handedness === "Right" ? crossZ > 0 : crossZ < 0;

  w.isBackOfHand = isBackOfHand;
  w.locked = true;
  tracker.lostFrames = 0;

  const distMoved = Math.hypot(rawTargetX - w.x, rawTargetY - w.y);
  const angleMoved = Math.abs(shortestAngleDiff(rawAngle, w.angle));
  const posAlpha = distMoved < 3.5 ? 0.05 : distMoved < 14 ? 0.22 : 0.5;
  const rotAlpha = angleMoved < 0.035 ? 0.05 : angleMoved < 0.18 ? 0.22 : 0.48;

  if (w.x === 0 && w.y === 0) {
    w.x = rawTargetX;
    w.y = rawTargetY;
    w.angle = rawAngle;
    w.wristSpan = rawWristSpan;
    w.tiltScale = aspectTilt;
  } else {
    w.x += (rawTargetX - w.x) * posAlpha;
    w.y += (rawTargetY - w.y) * posAlpha;
    w.angle += shortestAngleDiff(rawAngle, w.angle) * rotAlpha;
    w.wristSpan += (rawWristSpan - w.wristSpan) * posAlpha;
    w.tiltScale += (aspectTilt - w.tiltScale) * 0.2;
  }

  return isBackOfHand ? "Watch Face (Outer Wrist)" : "Strap Clasp (Inner Wrist)";
};

export const renderWatchOverlay = (ctx, tracker, productImage, productBounds, strapColor, scale, yOffset) => {
  const w = tracker.watch;
  if (!w.locked || !productImage) return;

  const watchAspect =
    productBounds.width > 0 && productBounds.height > 0
      ? productBounds.height / productBounds.width
      : 1.5;

  const wristSpan = w.wristSpan * 1.06 * scale;
  const strapWidthAlongArm = (wristSpan / watchAspect) * w.tiltScale;
  const userOffsetAlongArm = (yOffset / 100) * w.wristSpan;

  ctx.save();
  ctx.translate(w.x, w.y);
  ctx.rotate(w.angle);
  ctx.translate(-userOffsetAlongArm, 0);

  ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;

  if (w.isBackOfHand) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(
      -strapWidthAlongArm * 0.6,
      -wristSpan / 2,
      strapWidthAlongArm * 1.2,
      wristSpan,
      strapWidthAlongArm * 0.25
    );
    ctx.clip();

    ctx.drawImage(
      productImage,
      productBounds.x,
      productBounds.y,
      productBounds.width,
      productBounds.height,
      -strapWidthAlongArm / 2,
      -wristSpan / 2,
      strapWidthAlongArm,
      wristSpan
    );

    ctx.shadowColor = "transparent";
    const wrapGrad = ctx.createLinearGradient(0, -wristSpan / 2, 0, wristSpan / 2);
    wrapGrad.addColorStop(0, "rgba(0, 0, 0, 0.55)");
    wrapGrad.addColorStop(0.16, "rgba(0, 0, 0, 0.08)");
    wrapGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.06)");
    wrapGrad.addColorStop(0.84, "rgba(0, 0, 0, 0.08)");
    wrapGrad.addColorStop(1, "rgba(0, 0, 0, 0.55)");
    ctx.fillStyle = wrapGrad;
    ctx.fillRect(
      -strapWidthAlongArm * 0.6,
      -wristSpan / 2,
      strapWidthAlongArm * 1.2,
      wristSpan
    );
    ctx.restore();
  } else {
    drawWatchBackside(ctx, strapWidthAlongArm * 0.65, wristSpan, strapColor);
  }

  ctx.restore();
};

export const updateGarmentTracker = (tracker, pose, mirror, getX, getY) => {
  const g = tracker.garment;
  const nose = pose[0];
  const mouthLeft = pose[9];
  const mouthRight = pose[10];
  const leftShoulder = pose[11];
  const rightShoulder = pose[12];
  const leftHip = pose[23];
  const rightHip = pose[24];

  const hasValidShoulders =
    leftShoulder &&
    rightShoulder &&
    (leftShoulder.visibility ?? 1) > 0.25 &&
    (rightShoulder.visibility ?? 1) > 0.25;

  if (!hasValidShoulders) return null;

  const lx = getX(leftShoulder);
  const rx = getX(rightShoulder);
  const ly = getY(leftShoulder);
  const ry = getY(rightShoulder);

  const rawShoulderWidth = Math.hypot(rx - lx, ry - ly);
  const midShoulderX = (lx + rx) / 2;
  const midShoulderY = (ly + ry) / 2;

  // Always normalize angle so collar stays upright regardless of mirror/turn
  let rawAngle = Math.atan2(ry - ly, rx - lx);
  if (rawAngle > Math.PI / 2) rawAngle -= Math.PI;
  if (rawAngle < -Math.PI / 2) rawAngle += Math.PI;

  // Detect front vs back facing using nose visibility + shoulder orientation
  const noseVisible = nose && (nose.visibility ?? 0) > 0.4;
  // In mirrored view, user's left shoulder (11) should be on the right side (lx > rx) when facing front
  const facingFrontByShoulders = mirror ? lx > rx : rx > lx;
  const isFrontFacing = noseVisible || facingFrontByShoulders;

  // Estimate neck collar anchor cleanly at collarbone/neck base
  let neckBaseY = midShoulderY;
  if (mouthLeft && mouthRight && (mouthLeft.visibility ?? 1) > 0.25) {
    const chinY = (getY(mouthLeft) + getY(mouthRight)) / 2;
    neckBaseY = chinY + (midShoulderY - chinY) * 0.58;
  } else if (nose && (nose.visibility ?? 1) > 0.25) {
    const noseY = getY(nose);
    neckBaseY = midShoulderY - (midShoulderY - noseY) * 0.32;
  } else {
    neckBaseY = midShoulderY - rawShoulderWidth * 0.16;
  }

  let rawTorsoHeight = 0;
  if (leftHip && rightHip && (leftHip.visibility ?? 1) > 0.25) {
    const hipCenterY = (getY(leftHip) + getY(rightHip)) / 2;
    rawTorsoHeight = Math.max(0, hipCenterY - neckBaseY);
  }

  // 3D foreshortening when user turns sideways
  const expectedShoulderRatio = rawTorsoHeight > 0 ? Math.min(1, Math.max(0.55, rawShoulderWidth / (rawTorsoHeight * 0.85))) : 1;

  g.locked = true;
  g.isFrontFacing = isFrontFacing;
  tracker.lostFrames = 0;

  // Deadband + adaptive exponential smoothing (zero jitter when standing still)
  const distMoved = Math.hypot(midShoulderX - g.centerX, neckBaseY - g.centerY);
  const angleMoved = Math.abs(shortestAngleDiff(rawAngle, g.angle));
  const posAlpha = distMoved < 4 ? 0.05 : distMoved < 16 ? 0.22 : 0.45;
  const rotAlpha = angleMoved < 0.03 ? 0.05 : 0.28;

  if (g.shoulderWidth === 0) {
    g.shoulderWidth = rawShoulderWidth;
    g.centerX = midShoulderX;
    g.centerY = neckBaseY;
    g.angle = rawAngle;
    g.torsoHeight = rawTorsoHeight;
    g.tiltScale = expectedShoulderRatio;
  } else {
    g.shoulderWidth += (rawShoulderWidth - g.shoulderWidth) * posAlpha;
    g.centerX += (midShoulderX - g.centerX) * posAlpha;
    g.centerY += (neckBaseY - g.centerY) * posAlpha;
    g.angle += shortestAngleDiff(rawAngle, g.angle) * rotAlpha;
    g.torsoHeight += (rawTorsoHeight - g.torsoHeight) * posAlpha;
    g.tiltScale += (expectedShoulderRatio - g.tiltScale) * 0.18;
  }

  return isFrontFacing ? "Body Locked (Front)" : "Body Locked (Back View)";
};

export const renderGarmentOverlay = (ctx, tracker, productImage, productBounds, strapColor, scale, yOffset) => {
  const g = tracker.garment;
  if (!g.locked || !productImage) return;

  const baseWidth = Math.max(
    g.shoulderWidth * 1.78,
    g.torsoHeight ? g.torsoHeight * 1.25 : g.shoulderWidth * 1.78
  );
  const renderWidth = baseWidth * scale;
  const aspectRatio =
    productBounds.width > 0 && productBounds.height > 0
      ? productBounds.height / productBounds.width
      : 1.25;
  const renderHeight = renderWidth * aspectRatio;

  const userOffsetY = (yOffset / 100) * g.shoulderWidth * 1.4;
  const collarOffset = g.shoulderWidth * 0.12 + userOffsetY;

  ctx.save();
  ctx.translate(g.centerX, g.centerY - collarOffset);
  ctx.rotate(g.angle);

  // Soft drop shadow onto body
  ctx.shadowColor = "rgba(0, 0, 0, 0.32)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;

  // Clip with soft rounded shoulder & torso silhouette so edges look natural
  ctx.beginPath();
  ctx.roundRect(
    -renderWidth / 2,
    0,
    renderWidth,
    renderHeight,
    [renderWidth * 0.14, renderWidth * 0.14, 12, 12]
  );
  ctx.clip();

  if (g.isFrontFacing) {
    ctx.drawImage(
      productImage,
      productBounds.x,
      productBounds.y,
      productBounds.width,
      productBounds.height,
      -renderWidth / 2,
      0,
      renderWidth,
      renderHeight
    );
  } else {
    // Back-of-garment view when user turns around (uses sampled fabric color + soft silhouette)
    const { r, g: gc, b } = strapColor;
    ctx.fillStyle = `rgb(${Math.max(0, r - 12)}, ${Math.max(0, gc - 12)}, ${Math.max(0, b - 12)})`;
    ctx.fillRect(-renderWidth / 2, 0, renderWidth, renderHeight);
  }

  // 3D Cylindrical Torso Shading (darkens left & right body edges, subtle center highlight)
  ctx.shadowColor = "transparent";
  const bodyGrad = ctx.createLinearGradient(-renderWidth / 2, 0, renderWidth / 2, 0);
  bodyGrad.addColorStop(0, "rgba(0, 0, 0, 0.34)");
  bodyGrad.addColorStop(0.18, "rgba(0, 0, 0, 0.06)");
  bodyGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.05)");
  bodyGrad.addColorStop(0.82, "rgba(0, 0, 0, 0.06)");
  bodyGrad.addColorStop(1, "rgba(0, 0, 0, 0.34)");
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(-renderWidth / 2, 0, renderWidth, renderHeight);

  ctx.restore();
};
