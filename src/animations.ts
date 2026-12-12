import type { MotionProps, Transition } from "motion/react";

type CupAnimation = Pick<MotionProps, "initial" | "animate" | "transition">;

export const desktopBackgroundMotion: CupAnimation = {
  initial: { opacity: 0, scaleX: 1.015, scaleY: 1.015, x: -10.8, y: -6.75 },
  animate: {
    opacity: [0, 1, 1],
    scaleX: [1.015, 1, 1],
    scaleY: [1.015, 1, 1],
    x: [-10.8, 0, 0],
    y: [-6.75, 0, 0],
  },
  transition: {
    opacity: { duration: 24.5, times: [0, 0.0367, 1], ease: ["easeOut", "linear"] },
    scaleX: { duration: 24.5, times: [0, 0.051, 1], ease: ["easeOut", "linear"] },
    scaleY: { duration: 24.5, times: [0, 0.051, 1], ease: ["easeOut", "linear"] },
    x: { duration: 24.5, times: [0, 0.051, 1], ease: ["easeOut", "linear"] },
    y: { duration: 24.5, times: [0, 0.051, 1], ease: ["easeOut", "linear"] },
  },
};

const glide = [0.16, 1, 0.3, 1] as const;

type CupMotion = CupAnimation & { float: CupAnimation };

// Fly in once with a smooth glide, then hand off to a slow continuous float (no loop reset).
function cupAnimation(
  initial: { rotate: number; scaleX: number; scaleY: number; x: number; y: number },
  delay: number,
  bob: { rotate: number; x: number; y: number },
  floatDuration: number,
): CupMotion {
  return {
    initial: { opacity: 0, ...initial },
    animate: { opacity: 1, rotate: 0, scaleX: 1, scaleY: 1, x: 0, y: 0 },
    transition: {
      default: { duration: 1.9, ease: glide, delay },
      opacity: { duration: 0.7, ease: "easeOut", delay },
    },
    float: {
      initial: { x: 0, y: 0, rotate: 0 },
      animate: { x: [0, bob.x * 2, 0], y: [0, bob.y * 2.2, 0], rotate: [0, bob.rotate * 3, 0] },
      transition: { duration: floatDuration, ease: "easeInOut", repeat: Infinity, delay: delay + 1.9 },
    },
  } as CupMotion;
}

export const desktopCupMotions = {
  espresso: cupAnimation({ rotate: 9, scaleX: 0.86, scaleY: 0.86, x: -547.104, y: 12.569 }, 0.35, { rotate: -0.3, x: -2.827, y: -3.997 }, 6.2),
  vanilla: cupAnimation({ rotate: -7, scaleX: 0.86, scaleY: 0.86, x: -2.485, y: 800.275 }, 0.5, { rotate: 0.3, x: 2.97, y: -7.958 }, 6.8),
  mocha: cupAnimation({ rotate: 8, scaleX: 0.86, scaleY: 0.86, x: 61.661, y: -792.512 }, 0.65, { rotate: -0.25, x: -2.696, y: -4.65 }, 5.9),
  hazelnut: cupAnimation({ rotate: -9, scaleX: 0.86, scaleY: 0.86, x: 633.02, y: 61.876 }, 0.8, { rotate: 0.28, x: 2.731, y: -6.869 }, 6.5),
};

function shadowAnimation(cup: CupMotion): CupAnimation {
  const delay = (cup.transition as { default: { delay: number } }).default.delay;
  return {
    initial: { opacity: 0, scaleX: 0.8, scaleY: 0.85 },
    animate: { opacity: [0, 0.09, 0.07, 0.09], scaleX: [0.8, 1, 1.04, 1], scaleY: [0.85, 1, 1.06, 1] },
    transition: {
      default: { duration: 1.9, ease: glide, delay },
    },
  } as CupAnimation;
}

export const desktopShadowMotions = {
  espresso: shadowAnimation(desktopCupMotions.espresso),
  vanilla: shadowAnimation(desktopCupMotions.vanilla),
  mocha: shadowAnimation(desktopCupMotions.mocha),
  hazelnut: shadowAnimation(desktopCupMotions.hazelnut),
};

const desktopLoop = 24.5;
const mobileLoop = 8.9;

function entrance(y: number, start: number, end: number, duration: number): CupAnimation {
  const transition: Transition = {
    opacity: { duration, times: [0, start, end, 1], ease: ["easeOut", "easeOut", "linear"] },
    y: { duration, times: [0, start, end, 1], ease: ["easeOut", "easeOut", "linear"] },
  };
  return {
    initial: { opacity: 0, y },
    animate: { opacity: [0, 0, 1, 1], y: [y, y, 0, 0] },
    transition,
  };
}

export const desktopEntrances = {
  navigation: entrance(-24, 0.0265, 0.0531, desktopLoop),
  description: entrance(14, 0.0633, 0.0878, desktopLoop),
  primary: entrance(16, 0.0714, 0.0959, desktopLoop),
  secondary: entrance(16, 0.0776, 0.102, desktopLoop),
  brandDetails: entrance(12, 0.0816, 0.1061, desktopLoop),
};

export const mobileArtworkMotion: CupAnimation = {
  initial: { opacity: 0, scaleX: 1.025, scaleY: 1.025, x: -4.875, y: -10.55 },
  animate: { opacity: [0, 1, 1], scaleX: [1.025, 1, 1], scaleY: [1.025, 1, 1], x: [-4.875, 0, 0], y: [-10.55, 0, -2, 0, -2, 0] },
  transition: {
    opacity: { duration: mobileLoop, times: [0, 0.1067, 1], ease: ["easeOut", "linear"] },
    scaleX: { duration: mobileLoop, times: [0, 0.191, 1], ease: ["easeOut", "linear"] },
    scaleY: { duration: mobileLoop, times: [0, 0.191, 1], ease: ["easeOut", "linear"] },
    x: { duration: mobileLoop, times: [0, 0.191, 1], ease: ["easeOut", "linear"] },
    y: { duration: mobileLoop, times: [0, 0.191, 0.3933, 0.5955, 0.7978, 1], ease: ["easeOut", "easeInOut", "easeInOut", "easeInOut", "easeInOut"] },
  },
};

export const mobileEntrances = {
  navigation: entrance(-24, 0.073, 0.1517, mobileLoop),
  description: entrance(14, 0.2135, 0.2865, mobileLoop),
  primary: entrance(16, 0.236, 0.3146, mobileLoop),
  secondary: entrance(16, 0.2528, 0.3315, mobileLoop),
  brandDetails: entrance(16, 0.2809, 0.3596, mobileLoop),
};

export const desktopHeadline = { duration: desktopLoop, delay: 950, wordStep: 217.241, wordDuration: 700 };
export const desktopSubheadline = { duration: desktopLoop, delay: 1250, wordStep: 217.241, wordDuration: 700 };
export const mobileHeadline = { duration: mobileLoop, delay: 950, wordStep: 232.759, wordDuration: 750 };
export const mobileSubheadline = { duration: mobileLoop, delay: 1300, wordStep: 232.759, wordDuration: 750 };
