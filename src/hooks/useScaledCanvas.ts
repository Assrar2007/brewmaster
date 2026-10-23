import { useLayoutEffect, useRef, useState } from "react";

export function useScaledCanvas(designWidth: number, designHeight: number) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateScale = () => {
      const { width, height } = viewport.getBoundingClientRect();
      if (!width || !height) return;
      setScale(Math.min(width / designWidth, height / designHeight));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [designHeight, designWidth]);

  return {
    viewportRef,
    stageStyle: { transform: `translate(-50%, -50%) scale(${scale})` },
  };
}
