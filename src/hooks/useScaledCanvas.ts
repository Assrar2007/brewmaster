import { useLayoutEffect, useRef, useState } from "react";

export function useScaledCanvas(
  designWidth: number,
  designHeight: number,
  fit: "contain" | "cover" | "fill" = "contain",
) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({ scale: 1, cover: false, fill: 1 });

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateScale = () => {
      const { width, height } = viewport.getBoundingClientRect();
      if (!width || !height) return;
      const horizontalScale = width / designWidth;
      const verticalScale = height / designHeight;
      const cover = fit === "cover" && horizontalScale >= verticalScale;
      const fill = Math.max(horizontalScale, verticalScale);
      if (fit === "fill") {
        // Fill the whole viewport, cropping whichever edge overflows, centred.
        setLayout({ scale: fill, cover: false, fill });
        return;
      }
      setLayout({
        scale: cover ? horizontalScale : Math.min(horizontalScale, verticalScale),
        cover,
        fill,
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
    /** Same artboard scaled to cover the whole viewport (edges cropped), for full-bleed artwork. */
    fillStageStyle: {
      top: "50%",
      transform: `translate(-50%, -50%) scale(${layout.fill})`,
      transformOrigin: "center",
    },
  };
}
