import { useEffect, useState, type RefObject } from "react";

/** True while at least `threshold` of the element is on screen. */
export function useInView(ref: RefObject<Element | null>, threshold = 0.5) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return inView;
}

/**
 * Slideshow timer: calls `advance` every `intervalMs` while `active`.
 * The countdown restarts whenever `resetKey` changes (e.g. the user picks a flavour),
 * so a manual choice always gets the full viewing time.
 */
export function useAutoAdvance(advance: () => void, intervalMs: number, active: boolean, resetKey: unknown) {
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(advance, intervalMs);
    return () => window.clearTimeout(timer);
    // advance is intentionally not a dependency: callers pass a fresh closure each render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, intervalMs, resetKey]);
}
