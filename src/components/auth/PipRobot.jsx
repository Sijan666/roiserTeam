import React, { useEffect, useRef, useState } from "react";
import styles from "./PipRobot.module.css";
import { drawLED } from "./pipLed";

const moodEyes = { idle: "idle", typing: "read", hover: "star", error: "cross", success: "heart", loading: "load", privacy: "shy", sleepy: "sleepy" };

const PipRobot = ({ mood = "idle", passwordFocused = false, passwordVisible = false, gaze = 0, compact = false }) => {
  const sharpCanvas = useRef(null);
  const glowCanvas = useRef(null);
  const antennaRef = useRef(null);
  const [eyeState, setEyeState] = useState("idle");
  const [dozing, setDozing] = useState(false);

  useEffect(() => {
    setDozing(false);
    const next = passwordFocused ? "privacy" : moodEyes[mood] || "idle";
    const previous = eyeState;
    const started = performance.now();
    let frame;
    const animate = (now) => {
      const progress = Math.min(1, (now - started) / 260);
      drawLED(sharpCanvas.current, previous, next, progress, { gaze });
      drawLED(glowCanvas.current, previous, next, progress, { glow: true, color: "rgb(220,255,236)", gaze });
      if (progress < 1) frame = requestAnimationFrame(animate);
      else setEyeState(next);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [mood, passwordFocused, gaze]);

  useEffect(() => {
    if (mood !== "idle" || passwordFocused) return undefined;
    setDozing(false);
    const timer = window.setTimeout(() => {
      drawLED(sharpCanvas.current, eyeState, "sleepy", 1);
      drawLED(glowCanvas.current, eyeState, "sleepy", 1, { glow: true, color: "rgb(220,255,236)", gaze });
      setEyeState("sleepy");
      setDozing(true);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [mood, passwordFocused, gaze]);

  useEffect(() => {
    if (mood !== "idle" || passwordFocused || dozing) return undefined;
    const blink = window.setTimeout(() => {
      drawLED(sharpCanvas.current, eyeState, "blink", 1);
      drawLED(glowCanvas.current, eyeState, "blink", 1, { glow: true, color: "rgb(220,255,236)", gaze });
      const reopen = () => {
        drawLED(sharpCanvas.current, "blink", "idle", 1, { gaze });
        drawLED(glowCanvas.current, "blink", "idle", 1, { glow: true, color: "rgb(220,255,236)", gaze });
        setEyeState("idle");
      };
      window.setTimeout(reopen, 130);
      if (Math.random() > 0.72) window.setTimeout(() => {
        drawLED(sharpCanvas.current, "idle", "blink", 1);
        drawLED(glowCanvas.current, "idle", "blink", 1, { glow: true, color: "rgb(220,255,236)", gaze });
        window.setTimeout(reopen, 130);
      }, 230);
    }, 1800 + Math.random() * 2800);
    return () => window.clearTimeout(blink);
  }, [mood, passwordFocused, dozing, eyeState, gaze]);

  useEffect(() => {
    let frame;
    let previousTime = performance.now();
    let previousY = 0;
    let angle = 0;
    const tick = (now) => {
      const time = now / 1000;
      const targetY = passwordFocused ? 10 : mood === "success" ? -12 : mood === "error" ? 0 : mood === "sleepy" ? 24 : 0;
      const velocityY = (targetY - previousY) / Math.max(0.016, (now - previousTime) / 1000);
      const targetAngle = -gaze * 1.6 - velocityY * 0.008 + Math.sin(time * 1.6) * (mood === "idle" ? 1.2 : 0.3);
      angle += (targetAngle - angle) * 0.12;
      if (antennaRef.current) antennaRef.current.style.setProperty("--spring-angle", `${angle}deg`);
      previousY = targetY;
      previousTime = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [mood, passwordFocused, gaze]);

  return <div className={`${styles.stage} ${compact ? styles.compact : ""} ${mood === "error" ? styles.error : ""} ${mood === "success" ? styles.success : ""} ${mood === "loading" ? styles.loading : ""} ${dozing ? styles.sleepy : ""} ${passwordFocused ? styles.privacy : ""} ${passwordVisible ? styles.peek : ""}`} style={{ "--gaze": gaze }} aria-label="Pip, Roiser's animated shopping companion" role="img">
    <div className={`${styles.robot} ${mood === "typing" ? styles.typing : ""}`}>
      <div ref={antennaRef} className={styles.antenna}><i className={styles.antennaBall} /></div>
      <div className={`${styles.ears} ${styles.earLeft}`}><i className={styles.earLight} /></div><div className={`${styles.ears} ${styles.earRight}`}><i className={styles.earLight} /></div>
      <div className={styles.head}><div className={styles.bezel}><i className={styles.reflection} /><div className={styles.canvases}><canvas ref={glowCanvas} /><canvas ref={sharpCanvas} /></div></div></div>
    </div>
    <div className={styles.hands}><i className={`${styles.hand} ${styles.handLeft}`} /><i className={`${styles.hand} ${styles.handRight}`} /></div>
  </div>;
};

export default PipRobot;
