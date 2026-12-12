import { motion, type TargetAndTransition, type Transition } from "motion/react";
import { WORLD_SIZE, worldPieces, type WorldPiece } from "./multiversePieces";
import styles from "./CoffeeMultiverse.module.css";

// Each value goes a -> b -> a and repeats; duration is one full breath (in and out).
const loop = (duration: number, delay: number): Transition =>
  ({ duration: duration * 2, delay, ease: "easeInOut", repeat: Infinity }) as Transition;

const breath = (target: Record<string, number[]>): TargetAndTransition =>
  Object.fromEntries(Object.entries(target).map(([key, [a, b]]) => [key, [a, b, a]])) as TargetAndTransition;

// Deterministic per-piece variety so neighbours never breathe in lockstep.
function vary(index: number, min: number, max: number) {
  const t = (Math.sin(index * 12.9898) * 43758.5453) % 1;
  return min + Math.abs(t) * (max - min);
}

function motionFor(piece: WorldPiece, index: number): { animate: TargetAndTransition; transition: Transition } {
  const period = vary(index, 4.2, 6.8);
  const delay = vary(index + 3, 0, 1.6);
  switch (piece.kind) {
    case "orb": // chocolate balls, nuts, pearls: bob and swell
      return {
        animate: breath({ y: [5, -9], scale: [0.97, 1.045], rotate: [-2.5, 2.5] }),
        transition: { y: loop(period, delay), scale: loop(period * 0.8, delay), rotate: loop(period * 1.4, delay) },
      };
    case "ringed": // ringed planets tilt slowly as they breathe
      return {
        animate: breath({ y: [4, -7], scale: [0.985, 1.03], rotate: [-1.6, 1.6] }),
        transition: { y: loop(period, delay), scale: loop(period * 0.9, delay), rotate: loop(period * 1.6, delay) },
      };
    case "cloud": // vanilla scoops on clouds drift sideways
      return {
        animate: breath({ x: [-6, 6], y: [3, -7], scale: [0.985, 1.03] }),
        transition: { x: loop(period * 1.3, delay), y: loop(period, delay), scale: loop(period * 0.85, delay) },
      };
    case "crystal": // cocoa crystals: slow deep breath
    case "planet": // big floating worlds with their falls
      return {
        animate: breath({ y: [4, -8], scale: [0.99, 1.022], rotate: [-0.5, 0.5] }),
        transition: { y: loop(period * 1.15, delay), scale: loop(period, delay), rotate: loop(period * 1.7, delay) },
      };
    case "island": // grassy islands at the edges
      return {
        animate: breath({ y: [4, -6], rotate: [-1, 1], scale: [0.99, 1.02] }),
        transition: { y: loop(period, delay), rotate: loop(period * 1.5, delay), scale: loop(period * 0.9, delay) },
      };
    case "flow": // the river of coffee / milk / caramel along the bottom rolls like a wave
      return {
        animate: breath({ x: [-14, 14], scaleY: [0.95, 1.06], skewX: [-1.2, 1.2] }),
        transition: { x: loop(7.5, 0), scaleY: loop(4.6, 0.4), skewX: loop(6.2, 0.8) },
      };
    default: // base: everything else barely breathes
      return { animate: breath({ scale: [1, 1.008] }), transition: { scale: loop(6, 0) } };
  }
}

export default function BreathingWorlds({
  flavorId,
  box,
  reducedMotion,
}: {
  flavorId: string;
  box: { x: number; y: number; width: number; height: number };
  reducedMotion: boolean;
}) {
  const pieces = worldPieces[flavorId] ?? [];
  // Match the old <img object-fit: cover> placement of the full worlds image.
  const scale = Math.max(box.width / WORLD_SIZE.width, box.height / WORLD_SIZE.height);
  const offsetX = (box.width - WORLD_SIZE.width * scale) / 2;
  const offsetY = (box.height - WORLD_SIZE.height * scale) / 2;

  return (
    <div className={styles.worlds} style={{ left: box.x, top: box.y, width: box.width, height: box.height, overflow: "hidden" }}>
      <div
        className={styles.worldPieces}
        style={{ width: WORLD_SIZE.width, height: WORLD_SIZE.height, transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})` }}
      >
        {pieces.map((piece, index) => {
          const { animate, transition } = motionFor(piece, index);
          return (
            <motion.img
              key={piece.src}
              className={styles.worldPiece}
              src={piece.src}
              alt=""
              draggable={false}
              style={{
                left: piece.x,
                top: piece.y,
                width: piece.w,
                height: piece.h,
                transformOrigin: piece.kind === "flow" ? "50% 100%" : `${piece.ox}% ${piece.oy}%`,
              }}
              animate={reducedMotion ? undefined : animate}
              transition={reducedMotion ? undefined : transition}
            />
          );
        })}
      </div>
    </div>
  );
}
