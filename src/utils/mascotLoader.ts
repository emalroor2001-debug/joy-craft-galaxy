const MASCOT_SRC = '/assets/aistudio/1797274143168_ee3693ed.png';

export interface ProcessedMascot {
  canvas: HTMLCanvasElement;
  dataUrl: string;
  aspect: number;
}

let cachedPromise: Promise<ProcessedMascot> | null = null;

function removeOuterWhiteBackground(img: HTMLImageElement): ProcessedMascot {
  // Downscale cleanly to max 880px width for crisp rendering and low mobile VRAM
  const maxW = 880;
  const scale = Math.min(1, maxW / img.naturalWidth);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;

  // Determine background pixels via border-seeded BFS so interior whites
  // (astronaut suit, muzzle, tail tip, helmet highlights) stay 100% intact.
  const isBg = new Uint8Array(total);
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isNeutralBrightOrTransparent = (idx: number): boolean => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const a = data[p + 3];
    if (a < 24) return true;
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    // Catch pure white and soft gray anti-aliased exterior matting
    return minC > 224 && maxC - minC < 24;
  };

  const pushIfBg = (x: number, y: number) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isNeutralBrightOrTransparent(idx)) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed all 4 borders
  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;

    if (x > 0) pushIfBg(x - 1, y);
    if (x < w - 1) pushIfBg(x + 1, y);
    if (y > 0) pushIfBg(x, y - 1);
    if (y < h - 1) pushIfBg(x, y + 1);
  }

  // Clear exterior background pixels
  for (let i = 0; i < total; i++) {
    if (isBg[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // Edge feathering + white-halo decontamination for 1px-2px border around subject
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (isBg[idx]) continue;

      let bgNeighbors = 0;
      if (isBg[idx - 1]) bgNeighbors++;
      if (isBg[idx + 1]) bgNeighbors++;
      if (isBg[idx - w]) bgNeighbors++;
      if (isBg[idx + w]) bgNeighbors++;

      if (bgNeighbors > 0) {
        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);

        // Decontaminate neutral bright fringe pixels bordering transparent space
        if (minC > 195 && maxC - minC < 26) {
          const factor = bgNeighbors >= 2 ? 0.28 : 0.55;
          data[p + 3] = Math.round(data[p + 3] * factor);
          // Shift fringe slightly toward deep lavender instead of stark white
          data[p] = Math.round(r * 0.72 + 45 * 0.28);
          data[p + 1] = Math.round(g * 0.72 + 32 * 0.28);
          data[p + 2] = Math.round(b * 0.78 + 86 * 0.22);
        } else if (bgNeighbors >= 2) {
          data[p + 3] = Math.round(data[p + 3] * 0.78);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Tightly crop to non-transparent bounds (+8px margin)
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 14) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const pad = 8;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);

  const cropW = Math.max(1, maxX - minX + 1);
  const cropH = Math.max(1, maxY - minY + 1);

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = cropW;
  cropCanvas.height = cropH;
  const cropCtx = cropCanvas.getContext('2d')!;
  cropCtx.drawImage(workCanvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

  return {
    canvas: cropCanvas,
    dataUrl: cropCanvas.toDataURL('image/png'),
    aspect: cropW / cropH,
  };
}

export function loadCleanMascot(): Promise<ProcessedMascot> {
  if (!cachedPromise) {
    cachedPromise = new Promise<ProcessedMascot>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          resolve(removeOuterWhiteBackground(img));
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = (err) => reject(err);
      img.src = MASCOT_SRC;
    });
  }
  return cachedPromise;
}
