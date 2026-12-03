import { useEffect, useRef, useState } from "react";

/** How long each hero slide stays on screen. Drives the hero countdown bar too. */
export const SLIDE_INTERVAL_MS = 3000;

/**
 * Auto-advancing carousel index. Every slide gets a full turn however it was
 * reached, and pausing keeps the time it had left, so the countdown bar and the
 * slides stay in step. The index is clamped whenever the number of slides shrinks.
 */
export function useHeroSlider(slideCount: number, paused: boolean) {
  const [activeSlide, setActiveSlide] = useState(0);

  const remainingMs = useRef(SLIDE_INTERVAL_MS);

  // Declared before the timer below, so a new slide starts its turn with the full time.
  useEffect(() => {
    remainingMs.current = SLIDE_INTERVAL_MS;
  }, [activeSlide, slideCount]);

  useEffect(() => {
    if (paused || slideCount <= 1) return;

    const startedAt = Date.now();
    const timer = window.setTimeout(() => {
      setActiveSlide((prev) => (prev + 1) % slideCount);
    }, remainingMs.current);

    return () => {
      window.clearTimeout(timer);
      remainingMs.current = Math.max(0, remainingMs.current - (Date.now() - startedAt));
    };
  }, [activeSlide, slideCount, paused]);

  useEffect(() => {
    if (slideCount === 0 || activeSlide >= slideCount) setActiveSlide(0);
  }, [activeSlide, slideCount]);

  const safeActiveSlide = slideCount === 0 ? 0 : Math.min(activeSlide, slideCount - 1);

  return { activeSlide: safeActiveSlide, setActiveSlide };
}
