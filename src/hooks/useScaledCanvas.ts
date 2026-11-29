import { useLayoutEffect, useRef, useState } from "react";

export function useScaledCanvas(
  designWidth: number,
  designHeight: number,
  fit: "contain" | "cover" = "contain",
) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({ scale: 1, cover: false });

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateScale = () => {
      const { width, height } = viewport.getBoundingClientRect();
      if (!width || !height) return;
      const horizontalScale = width / designWidth;
      const verticalScale = height / designHeight;
      const cover = fit === "cover" && horizontalScale >= verticalScale;
      setLayout({
        scale: cover ? horizontalScale : Math.min(horizontalScale, verticalScale),
        cover,
      });
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [designHeight, designWidth, fit]);

  return {
    viewportRef,
    stageStyle: {
      top: layout.cover ? 0 : "50%",
      transform: layout.cover
        ? `translate(-50%, 0) scale(${layout.scale})`
        : `translate(-50%, -50%) scale(${layout.scale})`,
      transformOrigin: layout.cover ? "center top" : "center",
    },
  };
}
