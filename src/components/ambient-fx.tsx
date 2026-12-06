"use client";

import { useEffect } from "react";

/**
 * Minimal global motion: a 1px scroll progress rule and the header's
 * elevated border once the page moves. Everything is decorative and
 * disabled when the user prefers reduced motion.
 */
export function AmbientFx() {
  useEffect(() => {
    const root = document.documentElement;

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const max = root.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        root.style.setProperty("--scroll-progress", progress.toFixed(4));
        root.dataset.scrolled = window.scrollY > 8 ? "true" : "false";
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true" />;
}
