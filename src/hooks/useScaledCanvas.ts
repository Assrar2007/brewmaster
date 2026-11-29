import { useLayoutEffect, useRef, useState } from "react";

export function useScaledCanvas(
  designWidth: number,
  designHeight: number,
  fit: "contain" | "cover" = "contain",
) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateScale = () => {
      const { width, height } = viewport.getBoundingClientRect();
      if (!width || !height) return;
      const horizontalScale = width / designWidth;
      const verticalScale = height / designHeight;
      setScale(fit === "cover" ? Math.max(horizontalScale, verticalScale) : Math.min(horizontalScale, verticalScale));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [designHeight, designWidth, fit]);

  return {
    viewportRef,
    stageStyle: {
      top: fit === "cover" ? 0 : "50%",
      transform: fit === "cover" ? `translate(-50%, 0) scale(${scale})` : `translate(-50%, -50%) scale(${scale})`,
      transformOrigin: fit === "cover" ? "center top" : "center",
    },
  };
}
