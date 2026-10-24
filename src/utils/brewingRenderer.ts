export type FlavorId = "classic-espresso" | "vanilla-latte" | "dark-mocha" | "hazelnut-blend";

export type BrewingSequence = {
  directory: string;
  frameCount: number;
  fps: number;
  dimensions: { width: number; height: number };
  filenamePattern: string;
  firstFrame: number;
  lastFrame: number;
};

type Manifest = { flavors: Record<FlavorId, BrewingSequence> };

type CachedFrame = { image: HTMLImageElement; flavor: FlavorId; frame: number };

export type BrewingRenderer = {
  update: (flavor: FlavorId, progress: number, reducedMotion: boolean) => void;
  dispose: () => void;
};

const MAX_CACHED_FRAMES = 18;
const MAX_CONCURRENT_LOADS = 4;

function frameUrl(sequence: BrewingSequence, frame: number) {
  const fileName = sequence.filenamePattern.replace("{frame:03}", String(frame).padStart(3, "0"));
  return `/${sequence.directory}/${fileName}`;
}

export function createBrewingRenderer(
  canvas: HTMLCanvasElement,
  manifest: Manifest,
  onLoadingChange: (loading: boolean, failed: boolean) => void,
): BrewingRenderer {
  const context = canvas.getContext("2d", { alpha: false, desynchronized: true });
  const cache = new Map<string, CachedFrame>();
  const failed = new Set<string>();
  const queued = new Map<string, { flavor: FlavorId; frame: number; priority: number }>();
  const inFlight = new Map<string, HTMLImageElement>();
  let current: { flavor: FlavorId; progress: number; reducedMotion: boolean } = {
    flavor: "classic-espresso",
    progress: 0,
    reducedMotion: false,
  };
  let loadCount = 0;
  let rafId = 0;
  let resizeRafId = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let isDisposed = false;
  let loading = true;
  let drawDirection = 1;
  let previousTarget: { flavor: FlavorId; frame: number } | null = null;

  const reportLoading = (next: boolean, hasFailed = false) => {
    if (loading !== next || hasFailed) {
      loading = next;
      onLoadingChange(next, hasFailed);
    }
  };

  const keyFor = (flavor: FlavorId, frame: number) => `${flavor}:${frame}`;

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
      const [key, task] = [...queued.entries()].sort((a, b) => a[1].priority - b[1].priority)[0];
      queued.delete(key);
      if (cache.has(key) || failed.has(key)) continue;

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
          const target = current.reducedMotion
            ? manifest.flavors[current.flavor].lastFrame
            : manifest.flavors[current.flavor].firstFrame +
              Math.round(current.progress * (manifest.flavors[current.flavor].frameCount - 1));
          reportLoading(!cache.has(keyFor(current.flavor, target)));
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

  const requestFrame = (flavor: FlavorId, frame: number, priority: number) => {
    const sequence = manifest.flavors[flavor];
    if (frame < sequence.firstFrame || frame > sequence.lastFrame) return;
    const key = keyFor(flavor, frame);
    const cached = cache.get(key);
    if (cached) {
      touch(key, cached);
      return;
    }
    if (failed.has(key) || inFlight.has(key)) return;
    const existing = queued.get(key);
    queued.set(key, { flavor, frame, priority: existing ? Math.min(existing.priority, priority) : priority });
  };

  const resize = () => {
    if (resizeRafId || isDisposed) return;
    resizeRafId = window.requestAnimationFrame(() => {
      resizeRafId = 0;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height || !context || isDisposed) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      const backingWidth = Math.round(width * dpr);
      const backingHeight = Math.round(height * dpr);
      if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
        canvas.width = backingWidth;
        canvas.height = backingHeight;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      scheduleDraw();
    });
  };

  function draw() {
    rafId = 0;
    if (isDisposed || !context || !width || !height) return;

    const sequence = manifest.flavors[current.flavor];
    const targetFrame = current.reducedMotion
      ? sequence.lastFrame
      : sequence.firstFrame + Math.round(current.progress * (sequence.frameCount - 1));
    const targetKey = keyFor(current.flavor, targetFrame);
    let record = cache.get(targetKey);

    if (!record) {
      for (let distance = 1; distance < sequence.frameCount; distance += 1) {
        const before = cache.get(keyFor(current.flavor, targetFrame - distance));
        const after = cache.get(keyFor(current.flavor, targetFrame + distance));
        if (before || after) {
          record = before ?? after;
          break;
        }
      }
    }

    context.clearRect(0, 0, width, height);
    context.fillStyle = "#1b100b";
    context.fillRect(0, 0, width, height);

    if (record) {
      const image = record.image;
      const scaleCover = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const coverWidth = image.naturalWidth * scaleCover;
      const coverHeight = image.naturalHeight * scaleCover;
      context.drawImage(image, (width - coverWidth) / 2, (height - coverHeight) / 2, coverWidth, coverHeight);
      context.fillStyle = "rgba(23, 13, 8, 0.34)";
      context.fillRect(0, 0, width, height);

      const scaleContain = Math.min(width / image.naturalWidth, height / image.naturalHeight);
      const imageWidth = image.naturalWidth * scaleContain;
      const imageHeight = image.naturalHeight * scaleContain;
      context.drawImage(image, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
      if (targetFrame === record.frame && targetKey === keyFor(record.flavor, record.frame)) {
        touch(targetKey, record);
        reportLoading(false);
      } else {
        reportLoading(true);
      }
    } else {
      reportLoading(true, failed.has(targetKey));
    }
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    update(flavor, progress, reducedMotion) {
      const sequence = manifest.flavors[flavor];
      if (!sequence || isDisposed) return;
      const normalizedProgress = Math.max(0, Math.min(progress, 1));
      const targetFrame = reducedMotion
        ? sequence.lastFrame
        : sequence.firstFrame + Math.round(normalizedProgress * (sequence.frameCount - 1));

      if (previousTarget?.flavor === flavor && targetFrame !== previousTarget.frame) {
        drawDirection = targetFrame > previousTarget.frame ? 1 : -1;
      } else if (previousTarget?.flavor !== flavor) {
        drawDirection = 1;
      }
      previousTarget = { flavor, frame: targetFrame };
      current = { flavor, progress: normalizedProgress, reducedMotion };

      requestFrame(flavor, targetFrame, 0);
      for (let distance = 1; distance <= 10; distance += 1) {
        requestFrame(flavor, targetFrame + distance * drawDirection, distance);
        requestFrame(flavor, targetFrame - distance * drawDirection, distance + 0.25);
      }
      for (let distance = 16; distance <= 40; distance += 8) {
        requestFrame(flavor, targetFrame + distance * drawDirection, distance);
      }
      if (queued.size > 42) {
        const keep = [...queued.entries()].sort((a, b) => a[1].priority - b[1].priority).slice(0, 42);
        queued.clear();
        for (const [key, task] of keep) queued.set(key, task);
      }
      reportLoading(!cache.has(keyFor(flavor, targetFrame)));
      pumpQueue();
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
