"use client";

import { useEffect, useRef } from "react";

type AsciiBackgroundProps = {
  className?: string;
  /** Lower = denser. */
  cellSize?: number;
  /** 0-1, overall opacity. */
  opacity?: number;
};

const CHARS = " .,:;|!+*=%#@0123456789ABCDEF<>/\\[]{}()$-_SW";

// Deterministic pseudo-random so the field is stable across renders.
function hash(x: number, y: number, t: number) {
  const n = Math.sin(x * 127.1 + y * 311.7 + t * 0.13) * 43758.5453123;
  return n - Math.floor(n);
}

export function AsciiBackground({ className = "", cellSize = 18, opacity = 0.55 }: AsciiBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;


    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / cellSize) + 2;
      rows = Math.ceil(height / cellSize) + 2;
      draw(0);
    };

    const glyph = (v: number) => {
      const i = Math.floor(v * CHARS.length);
      return CHARS[Math.max(0, Math.min(CHARS.length - 1, i))];
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Faint scan field
      const fontSize = Math.max(10, Math.floor(cellSize * 0.72));
      ctx.font = `${fontSize}px var(--font-dm-mono), ui-monospace, monospace`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      const scanY = ((time * 0.045) % (height + 220)) - 110;
      const pulse = (Math.sin(time * 0.0012) + 1) * 0.5;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const px = x * cellSize;
          const py = y * cellSize;
          const n = hash(x, y, Math.floor(time * 0.00035));
          const wave = (Math.sin(x * 0.23 + time * 0.0008) + Math.cos(y * 0.17 - time * 0.0006)) * 0.25 + 0.5;
          const v = n * 0.65 + wave * 0.35;

          // Scan band boosts brightness near the sweep line.
          const dist = Math.abs(py - scanY);
          const band = Math.max(0, 1 - dist / 140);
          const a = (0.025 + v * 0.07 + band * 0.22) * opacity;

          if (a < 0.018) continue;
          const isHot = band > 0.55 && v > 0.62;
          const isAccent = v > 0.82 || (isHot && pulse > 0.35);
          ctx.fillStyle = isAccent
            ? `rgba(190, 242, 100, ${Math.min(0.9, a + 0.18)})`
            : `rgba(148, 163, 184, ${Math.min(0.55, a)})`;
          ctx.fillText(glyph(v + band * 0.25), px, py);
        }
      }

      // Horizontal scanline
      const grad = ctx.createLinearGradient(0, scanY - 80, 0, scanY + 80);
      grad.addColorStop(0, "rgba(190,242,100,0)");
      grad.addColorStop(0.5, "rgba(190,242,100,0.08)");
      grad.addColorStop(1, "rgba(190,242,100,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, scanY - 80, width, 160);
    };

    const loop = (time: number) => {
      draw(time);
      raf = window.requestAnimationFrame(loop);
    };

    resize();
    if (reduceMotion) {
      draw(0);
    } else {
      raf = window.requestAnimationFrame(loop);
    }

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener("resize", resize);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [cellSize, opacity]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
