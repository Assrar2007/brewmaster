import type { MotionProps, Transition } from "motion/react";

const bounceBack = (t: number) =>
  1 - Math.exp(-t * 7.7967) * (Math.cos(t * 5.4422) + 1.4327 * Math.sin(t * 5.4422));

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
    opacity: { duration: 24.5, times: [0, 0.0367, 1], ease: ["easeOut", "linear"], repeat: Infinity },
    scaleX: { duration: 24.5, times: [0, 0.051, 1], ease: ["easeOut", "linear"], repeat: Infinity },
    scaleY: { duration: 24.5, times: [0, 0.051, 1], ease: ["easeOut", "linear"], repeat: Infinity },
    x: { duration: 24.5, times: [0, 0.051, 1], ease: ["easeOut", "linear"], repeat: Infinity },
    y: { duration: 24.5, times: [0, 0.051, 1], ease: ["easeOut", "linear"], repeat: Infinity },
  },
};

const cupTimes = {
  espresso: [0, 0.1082, 0.1531, 0.1959, 0.2694, 0.3429, 0.4163, 0.4898, 0.5633, 0.6367, 0.7102, 0.7837, 0.8571, 1],
  vanilla: [0, 0.1184, 0.1633, 0.2016, 0.2751, 0.3486, 0.422, 0.4955, 0.569, 0.6424, 0.7159, 0.7894, 0.8629, 1],
  mocha: [0, 0.1286, 0.1735, 0.2073, 0.2808, 0.3543, 0.4278, 0.5012, 0.5747, 0.6482, 0.7216, 0.7951, 0.8686, 1],
  hazelnut: [0, 0.1388, 0.1837, 0.2131, 0.2865, 0.36, 0.4335, 0.5069, 0.5804, 0.6539, 0.7273, 0.8008, 0.8743, 1],
} as const;

const cupBobEase = (count: number) =>
  ["easeOut", bounceBack, ...Array.from({ length: Math.max(0, count - 2) }, () => "easeInOut")] as const;

function cupAnimation(
  name: keyof typeof cupTimes,
  initial: { rotate: number; scaleX: number; scaleY: number; x: number; y: number },
  arrival: number,
  bob: { rotate: number; x: number; y: number },
): CupAnimation {
  const times = cupTimes[name];
  const cupEases = cupBobEase(times.length - 1);
  return {
    initial: { opacity: 0, ...initial },
    animate: {
      opacity: [0, 0, 1, 1],
      rotate: [initial.rotate, initial.rotate, 0, ...Array.from({ length: 10 }, (_, index) => (index % 2 === 0 ? bob.rotate : 0)), 0],
      scaleX: [initial.scaleX, initial.scaleX, 1, 1],
      scaleY: [initial.scaleY, initial.scaleY, 1, 1],
      x: [initial.x, initial.x, 0, ...Array.from({ length: 10 }, (_, index) => (index % 2 === 0 ? bob.x : 0)), 0],
      y: [initial.y, initial.y, 0, ...Array.from({ length: 10 }, (_, index) => (index % 2 === 0 ? bob.y : 0)), 0],
    },
    transition: {
      opacity: { duration: 24.5, times: [0, arrival, arrival + 0.0098, 1], ease: ["easeOut", "easeOut", "linear"], repeat: Infinity },
      rotate: { duration: 24.5, times, ease: cupEases, repeat: Infinity },
      scaleX: { duration: 24.5, times: [0, arrival, arrival + 0.045, 1], ease: ["easeOut", bounceBack, "easeInOut"], repeat: Infinity },
      scaleY: { duration: 24.5, times: [0, arrival, arrival + 0.045, 1], ease: ["easeOut", bounceBack, "easeInOut"], repeat: Infinity },
      x: { duration: 24.5, times, ease: cupEases, repeat: Infinity },
      y: { duration: 24.5, times, ease: cupEases, repeat: Infinity },
    },
  } as CupAnimation;
}

export const desktopCupMotions = {
  espresso: cupAnimation("espresso", { rotate: 9, scaleX: 0.86, scaleY: 0.86, x: -547.104, y: 12.569 }, 0.1082, { rotate: -0.3, x: -2.827, y: -3.997 }),
  vanilla: cupAnimation("vanilla", { rotate: -7, scaleX: 0.86, scaleY: 0.86, x: -2.485, y: 800.275 }, 0.1184, { rotate: 0.3, x: 2.97, y: -7.958 }),
  mocha: cupAnimation("mocha", { rotate: 8, scaleX: 0.86, scaleY: 0.86, x: 61.661, y: -792.512 }, 0.1286, { rotate: -0.25, x: -2.696, y: -4.65 }),
  hazelnut: cupAnimation("hazelnut", { rotate: -9, scaleX: 0.86, scaleY: 0.86, x: 633.02, y: 61.876 }, 0.1388, { rotate: 0.28, x: 2.731, y: -6.869 }),
};

const shadowTimes = {
  espresso: [0, 0.1082, 0.1531, 0.1959, 0.2694, 0.3429, 0.4163, 0.4898, 0.5633, 0.6367, 0.7102, 0.7837, 0.8571, 1],
  vanilla: [0, 0.1184, 0.1633, 0.2016, 0.2751, 0.3486, 0.422, 0.4955, 0.569, 0.6424, 0.7159, 0.7894, 0.8629, 1],
  mocha: [0, 0.1286, 0.1735, 0.2073, 0.2808, 0.3543, 0.4278, 0.5012, 0.5747, 0.6482, 0.7216, 0.7951, 0.8686, 1],
  hazelnut: [0, 0.1388, 0.1837, 0.2131, 0.2865, 0.36, 0.4335, 0.5069, 0.5804, 0.6539, 0.7273, 0.8008, 0.8743, 1],
} as const;

function shadowAnimation(name: keyof typeof shadowTimes): CupAnimation {
  const times = shadowTimes[name];
  const values = [0.8, 0.8, 1, ...Array.from({ length: 10 }, (_, index) => (index % 2 === 0 ? 1.04 : 1)), 1];
  const yValues = [0.85, 0.85, 1, ...Array.from({ length: 10 }, (_, index) => (index % 2 === 0 ? 1.06 : 1)), 1];
  const opacity = [0, 0, 0.09, 0.065, 0.09, 0.065, 0.09, 0.065, 0.09, 0.065, 0.09, 0.065, 0.09, 0.09];
  const scaleEases = cupBobEase(times.length - 1);
  return {
    initial: { opacity: 0, scaleX: 0.8, scaleY: 0.85 },
    animate: { opacity, scaleX: values, scaleY: yValues },
    transition: {
      opacity: { duration: 24.5, times, ease: scaleEases, repeat: Infinity },
      scaleX: { duration: 24.5, times, ease: scaleEases, repeat: Infinity },
      scaleY: { duration: 24.5, times, ease: scaleEases, repeat: Infinity },
    },
  } as CupAnimation;
}

export const desktopShadowMotions = {
  espresso: shadowAnimation("espresso"),
  vanilla: shadowAnimation("vanilla"),
  mocha: shadowAnimation("mocha"),
  hazelnut: shadowAnimation("hazelnut"),
};

const desktopLoop = 24.5;
const mobileLoop = 8.9;

function entrance(y: number, start: number, end: number, duration: number): CupAnimation {
  const transition: Transition = {
    opacity: { duration, times: [0, start, end, 1], ease: ["easeOut", "easeOut", "linear"], repeat: Infinity },
    y: { duration, times: [0, start, end, 1], ease: ["easeOut", "easeOut", "linear"], repeat: Infinity },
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
    opacity: { duration: mobileLoop, times: [0, 0.1067, 1], ease: ["easeOut", "linear"], repeat: Infinity },
    scaleX: { duration: mobileLoop, times: [0, 0.191, 1], ease: ["easeOut", "linear"], repeat: Infinity },
    scaleY: { duration: mobileLoop, times: [0, 0.191, 1], ease: ["easeOut", "linear"], repeat: Infinity },
    x: { duration: mobileLoop, times: [0, 0.191, 1], ease: ["easeOut", "linear"], repeat: Infinity },
    y: { duration: mobileLoop, times: [0, 0.191, 0.3933, 0.5955, 0.7978, 1], ease: ["easeOut", "easeInOut", "easeInOut", "easeInOut", "easeInOut"], repeat: Infinity },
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
