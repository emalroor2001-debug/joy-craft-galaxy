import * as THREE from 'three';
import type { PlanetConfig } from '../data/planets';

// Deterministic PRNG for consistent, rich procedural surfaces across reloads
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface PlanetTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export function createPlanetTextures(
  config: PlanetConfig,
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): PlanetTextureSet {
  const width = isSoftwareGl ? 512 : 1024;
  const height = isSoftwareGl ? 256 : 512;
  const rng = mulberry32(hashId(config.id));

  // Albedo canvas
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  // Bump canvas (grayscale heightfield)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Base gradient fill
  const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0, config.secondaryColor);
  baseGrad.addColorStop(0.35, config.primaryColor);
  baseGrad.addColorStop(0.55, config.highlightColor);
  baseGrad.addColorStop(0.75, config.primaryColor);
  baseGrad.addColorStop(1, config.secondaryColor);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // Horizontal atmospheric / geological bands
  const bandCount = config.textureKind === 'hub_nebula' ? 38 : 22;
  for (let i = 0; i < bandCount; i++) {
    const y = rng() * height;
    const bandH = (0.015 + rng() * 0.07) * height;
    const alpha = 0.08 + rng() * 0.24;

    const palettePick = rng();
    let bandColor = config.primaryColor;
    if (palettePick < 0.35) bandColor = config.highlightColor;
    else if (palettePick < 0.7) bandColor = config.secondaryColor;
    else if (config.textureKind === 'hub_nebula') bandColor = '#F59E0B';

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = bandColor;

    // Seamless wavy band across X
    ctx.beginPath();
    ctx.moveTo(0, y);
    const waveAmp = (0.01 + rng() * 0.03) * height;
    const waveFreq = 2 + Math.floor(rng() * 4);
    const phase = rng() * Math.PI * 2;
    for (let x = 0; x <= width; x += 16) {
      const t = (x / width) * Math.PI * 2;
      const wy = y + Math.sin(t * waveFreq + phase) * waveAmp;
      ctx.lineTo(x, wy);
    }
    for (let x = width; x >= 0; x -= 16) {
      const t = (x / width) * Math.PI * 2;
      const wy = y + bandH + Math.cos(t * waveFreq + phase) * waveAmp * 0.8;
      ctx.lineTo(x, wy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Subtle bump striations
    bCtx.save();
    bCtx.globalAlpha = 0.14;
    bCtx.fillStyle = rng() > 0.5 ? '#b8b8b8' : '#4a4a4a';
    bCtx.fillRect(0, y, width, bandH * 0.55);
    bCtx.restore();
  }

  // Swirling storm ovals / clouds for gas giants & atmospheric worlds
  if (
    config.textureKind === 'hub_nebula' ||
    config.textureKind === 'teal_swirl' ||
    config.textureKind === 'sky_clouds' ||
    config.textureKind === 'rose_marble'
  ) {
    const swirlCount = config.textureKind === 'hub_nebula' ? 28 : 18;
    for (let i = 0; i < swirlCount; i++) {
      const cx = rng() * width;
      const cy = height * (0.14 + rng() * 0.72);
      const rx = (0.04 + rng() * 0.12) * width;
      const ry = (0.015 + rng() * 0.045) * height;
      const color = rng() > 0.45 ? config.highlightColor : config.secondaryColor;

      for (const offsetX of [-width, 0, width]) {
        const grad = ctx.createRadialGradient(
          cx + offsetX,
          cy,
          ry * 0.1,
          cx + offsetX,
          cy,
          rx,
        );
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.save();
        ctx.globalAlpha = 0.18 + rng() * 0.22;
        ctx.translate(cx + offsetX, cy);
        ctx.scale(1, ry / rx);
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Tactile craters for Matte Gold, Teal, and Glowing Violet Moon
  if (
    config.textureKind === 'gold_matte' ||
    config.textureKind === 'violet_moon' ||
    config.textureKind === 'teal_swirl'
  ) {
    const craterCount = config.textureKind === 'gold_matte' ? 32 : 24;
    for (let i = 0; i < craterCount; i++) {
      const cx = rng() * width;
      const cy = height * (0.12 + rng() * 0.76);
      const r = (0.012 + rng() * 0.036) * height;

      for (const offsetX of [-width, 0, width]) {
        // Color crater shadow & rim
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = config.secondaryColor;
        ctx.beginPath();
        ctx.arc(cx + offsetX, cy, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = config.highlightColor;
        ctx.lineWidth = Math.max(1.5, r * 0.16);
        ctx.beginPath();
        ctx.arc(cx + offsetX - r * 0.12, cy - r * 0.12, r * 0.92, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Bump crater depression + raised rim
        bCtx.save();
        const bGrad = bCtx.createRadialGradient(
          cx + offsetX,
          cy,
          r * 0.1,
          cx + offsetX,
          cy,
          r * 1.15,
        );
        bGrad.addColorStop(0, '#2a2a2a');
        bGrad.addColorStop(0.75, '#4c4c4c');
        bGrad.addColorStop(0.92, '#c8c8c8');
        bGrad.addColorStop(1, 'rgba(128,128,128,0)');
        bCtx.fillStyle = bGrad;
        bCtx.beginPath();
        bCtx.arc(cx + offsetX, cy, r * 1.15, 0, Math.PI * 2);
        bCtx.fill();
        bCtx.restore();
      }
    }
  }

  // Luminous violet/gold veins on Violet Moon & Hub
  if (config.textureKind === 'violet_moon' || config.textureKind === 'hub_nebula') {
    ctx.save();
    ctx.strokeStyle = config.textureKind === 'hub_nebula' ? '#FDE68A' : '#E9D5FF';
    ctx.globalAlpha = 0.26;
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      let x = rng() * width;
      let y = height * (0.2 + rng() * 0.6);
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let step = 0; step < 6; step++) {
        x += (rng() - 0.2) * (width * 0.08);
        y += (rng() - 0.5) * (height * 0.08);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function withAlpha(colorStr: string, alpha: number): string {
  const rgbaMatch = colorStr.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (rgbaMatch) {
    return `rgba(${rgbaMatch[1]}, ${rgbaMatch[2]}, ${rgbaMatch[3]}, ${alpha})`;
  }
  const c = new THREE.Color(colorStr);
  return `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, ${alpha})`;
}

export function createRingTexture(
  primaryHex: string,
  accentHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(cx, cy, size * 0.22, cx, cy, size * 0.5);
  grad.addColorStop(0.0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.08, withAlpha(primaryHex, 0.2));
  grad.addColorStop(0.18, withAlpha(accentHex, 0.67));
  grad.addColorStop(0.28, withAlpha(primaryHex, 0.13));
  grad.addColorStop(0.42, withAlpha(primaryHex, 0.8));
  grad.addColorStop(0.55, withAlpha(accentHex, 0.33));
  grad.addColorStop(0.68, withAlpha(primaryHex, 0.6));
  grad.addColorStop(0.76, 'rgba(0,0,0,0)');
  grad.addColorStop(0.84, withAlpha(accentHex, 0.53));
  grad.addColorStop(0.95, withAlpha(primaryHex, 0.13));
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Fine concentric grooves
  ctx.save();
  for (let r = size * 0.24; r < size * 0.49; r += 3.5) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 7 < 3.5 ? 'rgba(255,255,255,0.16)' : 'rgba(10,8,24,0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createSoftGlowTexture(innerColor: string, midColor: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.28, midColor);
  grad.addColorStop(0.65, withAlpha(midColor, 0.12));
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
