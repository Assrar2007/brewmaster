export type FlavorId = "classic-espresso" | "vanilla-latte" | "dark-mocha" | "hazelnut-blend";

export type BrewingSequence = {
  directory: string;
  frameCount: number;
  fps: number;
  dimensions: { width: number; height: number };
  filenamePattern: string;
  firstFrame: number;
  lastFrame: number;
  identicalFrameGroups?: number[][];
};

type Manifest = { flavors: Record<FlavorId, BrewingSequence> };

type CachedFrame = { image: HTMLImageElement; flavor: FlavorId; frame: number };

export type BrewingRenderer = {
  update: (flavor: FlavorId, progress: number) => void;
  dispose: () => void;
};

// ~3.7 MB decoded per 1280x720 frame: 96 frames keeps memory reasonable while covering
// a long stretch of scroll around the playhead.
const MAX_CACHED_FRAMES = 96;
const MAX_CONCURRENT_LOADS = 6;
const LOOKAHEAD = 28;
const LOOKBEHIND = 10;
// Fraction of the remaining distance the playhead covers per 60fps tick.
const FOLLOW = 0.16;

function frameUrl(sequence: BrewingSequence, frame: number) {
  const fileName = sequence.filenamePattern.replace("{frame:03}", String(frame).padStart(3, "0"));
  return `/${sequence.directory}/${fileName}`;
}

// The source video repeats a frame every five (pull-down). Dropping the repeats removes the
// regular hitch they cause while scrolling.
function uniqueFrames(sequence: BrewingSequence) {
  const duplicates = new Set<number>();
  for (const group of sequence.identicalFrameGroups ?? []) {
    for (const frame of group.slice(1)) duplicates.add(frame);
  }
  const frames: number[] = [];
  for (let frame = sequence.firstFrame; frame <= sequence.lastFrame; frame += 1) {
    if (!duplicates.has(frame)) frames.push(frame);
  }
  return frames;
}

export function createBrewingRenderer(
  canvas: HTMLCanvasElement,
  manifest: Manifest,
  onLoadingChange: (loading: boolean, failed: boolean) => void,
): BrewingRenderer {
  const context = canvas.getContext("2d", { alpha: false });
  const frameLists = new Map<FlavorId, number[]>();
  for (const id of Object.keys(manifest.flavors) as FlavorId[]) frameLists.set(id, uniqueFrames(manifest.flavors[id]));

  const cache = new Map<string, CachedFrame>();
  const failed = new Set<string>();
  const queued = new Map<string, { flavor: FlavorId; frame: number; priority: number }>();
  const inFlight = new Map<string, HTMLImageElement>();

  let flavor: FlavorId = "classic-espresso";
  let targetIndex = 0; // fractional index into the unique-frame list
  let shownIndex = 0;
  let direction = 1;
  let loadCount = 0;
  let rafId = 0;
  let resizeRafId = 0;
  let lastTick = 0;
  let width = 0;
  let height = 0;
  let isDisposed = false;
  let loading = true;

  const framesOf = (id: FlavorId) => frameLists.get(id) ?? [];
  const keyFor = (id: FlavorId, frame: number) => `${id}:${frame}`;

  const reportLoading = (next: boolean, hasFailed = false) => {
    if (loading !== next || hasFailed) {
      loading = next;
      onLoadingChange(next, hasFailed);
    }
  };

  const scheduleDraw = () => {
    if (isDisposed || rafId) return;
    rafId = window.requestAnimationFrame(draw);
  };

  const touch = (key: string, value: CachedFrame) => {
    cache.delete(key);
    cache.set(key, value);
  };

  const evictOldFrames = () => {
    while (cache.size > MAX_CACHED_FRAMES) {
      const oldestKey = cache.keys().next().value as string | undefined;
      if (!oldestKey) return;
      cache.delete(oldestKey);
    }
  };

  const pumpQueue = () => {
    while (!isDisposed && loadCount < MAX_CONCURRENT_LOADS && queued.size > 0) {
      let bestKey = "";
      let best: { flavor: FlavorId; frame: number; priority: number } | undefined;
      for (const [key, task] of queued) {
        if (!best || task.priority < best.priority) {
          best = task;
          bestKey = key;
        }
      }
      if (!best) return;
      const task = best;
      queued.delete(bestKey);
      if (cache.has(bestKey) || failed.has(bestKey)) continue;

      const key = bestKey;
      const image = new Image();
      image.decoding = "async";
      inFlight.set(key, image);
      loadCount += 1;
      image.onload = () => {
        const finish = () => {
          if (isDisposed) return;
          inFlight.delete(key);
          loadCount -= 1;
          touch(key, { image, flavor: task.flavor, frame: task.frame });
          evictOldFrames();
          scheduleDraw();
          pumpQueue();
        };
        if (typeof image.decode === "function") image.decode().catch(() => undefined).then(finish);
        else finish();
      };
      image.onerror = () => {
        inFlight.delete(key);
        loadCount -= 1;
        failed.add(key);
        reportLoading(false, true);
        pumpQueue();
      };
      image.src = frameUrl(manifest.flavors[task.flavor], task.frame);
    }
  };

  const requestIndex = (id: FlavorId, index: number, priority: number) => {
    const frames = framesOf(id);
    if (index < 0 || index >= frames.length) return;
    const frame = frames[index];
    const key = keyFor(id, frame);
    const cached = cache.get(key);
    if (cached) {
      touch(key, cached);
      return;
    }
    if (failed.has(key) || inFlight.has(key)) return;
    const existing = queued.get(key);
    queued.set(key, { flavor: id, frame, priority: existing ? Math.min(existing.priority, priority) : priority });
  };

  const prefetch = () => {
    const center = Math.round(targetIndex);
    queued.clear();
    requestIndex(flavor, center, 0);
    for (let d = 1; d <= LOOKAHEAD; d += 1) requestIndex(flavor, center + d * direction, d);
    for (let d = 1; d <= LOOKBEHIND; d += 1) requestIndex(flavor, center - d * direction, d + 0.5);
    pumpQueue();
  };

  // Nearest loaded frame to an index, searching outward.
  const nearest = (index: number) => {
    const frames = framesOf(flavor);
    const exact = cache.get(keyFor(flavor, frames[index]));
    if (exact) return exact;
    for (let d = 1; d < frames.length; d += 1) {
      const before = index - d >= 0 ? cache.get(keyFor(flavor, frames[index - d])) : undefined;
      if (before) return before;
      const after = index + d < frames.length ? cache.get(keyFor(flavor, frames[index + d])) : undefined;
      if (after) return after;
    }
    return undefined;
  };

  const resize = () => {
    if (resizeRafId || isDisposed) return;
    resizeRafId = window.requestAnimationFrame(() => {
      resizeRafId = 0;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height || !context || isDisposed) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      const backingWidth = Math.round(width * dpr);
      const backingHeight = Math.round(height * dpr);
      if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
        canvas.width = backingWidth;
        canvas.height = backingHeight;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.imageSmoothingQuality = "high";
      scheduleDraw();
    });
  };

  const paint = (image: HTMLImageElement, alpha: number) => {
    if (!context) return;
    const scaleCover = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const w = image.naturalWidth * scaleCover;
    const h = image.naturalHeight * scaleCover;
    context.globalAlpha = alpha;
    context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
    context.globalAlpha = 1;
  };

  function draw(now: number) {
    rafId = 0;
    if (isDisposed || !context || !width || !height) return;

    // Ease the playhead toward the scroll target, frame-rate independent.
    const dt = lastTick ? Math.min((now - lastTick) / (1000 / 60), 4) : 1;
    lastTick = now;
    const gap = targetIndex - shownIndex;
    shownIndex = Math.abs(gap) < 0.01 ? targetIndex : shownIndex + gap * (1 - Math.pow(1 - FOLLOW, dt));

    const frames = framesOf(flavor);
    const lower = Math.max(0, Math.min(Math.floor(shownIndex), frames.length - 1));
    const upper = Math.min(lower + 1, frames.length - 1);
    const blend = shownIndex - lower;
    const base = nearest(lower);
    const next = cache.get(keyFor(flavor, frames[upper]));

    if (base) {
      context.fillStyle = "#1b100b";
      context.fillRect(0, 0, width, height);
      paint(base.image, 1);
      // Crossfade into the following frame for in-between positions.
      if (next && upper !== lower && blend > 0.02) paint(next.image, blend);
      reportLoading(base.frame !== frames[lower]);
    } else {
      reportLoading(true, failed.has(keyFor(flavor, frames[lower])));
    }

    if (shownIndex !== targetIndex) scheduleDraw();
    else lastTick = 0;
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    update(nextFlavor, progress) {
      if (!manifest.flavors[nextFlavor] || isDisposed) return;
      const frames = framesOf(nextFlavor);
      const nextTarget = Math.max(0, Math.min(progress, 1)) * (frames.length - 1);

      if (nextFlavor !== flavor) {
        // New sequence: jump straight there instead of easing across flavours.
        flavor = nextFlavor;
        direction = 1;
        shownIndex = nextTarget;
      } else if (Math.abs(nextTarget - targetIndex) > 0.001) {
        direction = nextTarget > targetIndex ? 1 : -1;
      }
      targetIndex = nextTarget;

      prefetch();
      scheduleDraw();
    },
    dispose() {
      isDisposed = true;
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
      for (const image of inFlight.values()) {
        image.onload = null;
        image.onerror = null;
        image.src = "";
      }
      cache.clear();
      inFlight.clear();
      queued.clear();
    },
  };
}
