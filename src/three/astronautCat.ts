import * as THREE from 'three';
import { loadCleanMascot } from '../utils/mascotLoader';
import { createSoftGlowTexture } from './proceduralTextures';

export interface AstronautCatController {
  group: THREE.Group;
  update: (
    delta: number,
    elapsed: number,
    targetWorldPos: THREE.Vector3,
    isFlyingToPlanet: boolean,
  ) => void;
  dispose: () => void;
}

const _desiredPos = new THREE.Vector3();

export function createAstronautPurpleCat(): AstronautCatController {
  const group = new THREE.Group();
  let disposed = false;

  // 1. Soft Cosmic Lavender-Gold Aura Glow behind the Mascot
  const auraTex = createSoftGlowTexture(
    'rgba(216, 180, 254, 0.72)',
    'rgba(139, 92, 246, 0.28)',
  );
  const auraMat = new THREE.SpriteMaterial({
    map: auraTex,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const auraSprite = new THREE.Sprite(auraMat);
  auraSprite.scale.set(4.1, 4.1, 1);
  auraSprite.renderOrder = 9;
  group.add(auraSprite);

  // 2. Crisp Transparent Mascot Sprite (loaded from user's attached image with white BG stripped)
  const mascotMat = new THREE.SpriteMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    depthTest: true,
  });
  const mascotSprite = new THREE.Sprite(mascotMat);
  mascotSprite.renderOrder = 10;
  group.add(mascotSprite);

  let mascotTexture: THREE.CanvasTexture | null = null;
  let baseScaleY = 3.05;
  let baseScaleX = 3.05;

  loadCleanMascot()
    .then((processed) => {
      if (disposed) return;
      mascotTexture = new THREE.CanvasTexture(processed.canvas);
      mascotTexture.colorSpace = THREE.SRGBColorSpace;
      mascotTexture.minFilter = THREE.LinearMipmapLinearFilter;
      mascotTexture.magFilter = THREE.LinearFilter;
      mascotTexture.needsUpdate = true;

      mascotMat.map = mascotTexture;
      mascotMat.opacity = 1;
      mascotMat.needsUpdate = true;

      baseScaleY = 3.15;
      baseScaleX = baseScaleY * processed.aspect;
      mascotSprite.scale.set(baseScaleX, baseScaleY, 1);
    })
    .catch(() => {
      // Keep scene graceful if image fails to load
    });

  // 3. Subtle Magic Stardust Trail Particles around the Mascot
  const trailCount = 12;
  const trailSprites: THREE.Sprite[] = [];
  const trailTex = createSoftGlowTexture('rgba(253, 230, 138, 0.95)', 'rgba(196, 181, 253, 0.4)');
  const trailMat = new THREE.SpriteMaterial({
    map: trailTex,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  for (let i = 0; i < trailCount; i++) {
    const s = new THREE.Sprite(trailMat);
    const sz = 0.14 + (i % 3) * 0.06;
    s.scale.set(sz, sz, 1);
    s.renderOrder = 8;
    group.add(s);
    trailSprites.push(s);
  }

  // Place clearly in the foreground near the central Joy Craft planet
  group.position.set(2.35, -1.35, 5.4);

  let currentTilt = 0;

  return {
    group,
    update(delta, elapsed, targetWorldPos, isFlyingToPlanet) {
      const bobY = Math.sin(elapsed * 2.1) * 0.24;
      const swayX = Math.cos(elapsed * 1.45) * 0.16;

      if (isFlyingToPlanet) {
        // Hover in foreground beside the selected planet (left-foreground, clear of RTL card)
        _desiredPos.set(
          targetWorldPos.x - 1.48 + swayX * 0.45,
          targetWorldPos.y - 0.18 + bobY * 0.65,
          targetWorldPos.z + 2.15,
        );
      } else {
        // Clearly visible in the foreground beside the central purple Joy Craft planet
        _desiredPos.set(2.35 + swayX, -1.35 + bobY, 5.4);
      }

      const speed = isFlyingToPlanet ? 4.2 : 2.8;
      group.position.x = THREE.MathUtils.damp(group.position.x, _desiredPos.x, speed, delta);
      group.position.y = THREE.MathUtils.damp(group.position.y, _desiredPos.y, speed, delta);
      group.position.z = THREE.MathUtils.damp(group.position.z, _desiredPos.z, speed, delta);

      const dx = _desiredPos.x - group.position.x;
      const dy = _desiredPos.y - group.position.y;
      const distSq = dx * dx + dy * dy;

      // Gentle banking tilt while flying + playful float wobble at rest
      const targetTilt = THREE.MathUtils.clamp(
        -dx * 0.09 + Math.sin(elapsed * 1.35) * 0.055,
        -0.32,
        0.32,
      );
      currentTilt = THREE.MathUtils.damp(currentTilt, targetTilt, 5, delta);
      mascotMat.rotation = currentTilt;

      // Subtle scale adjustment when zoomed closely into a smaller service planet
      const zoomScaleFactor = isFlyingToPlanet ? 0.62 : 1.0;
      const targetSy = baseScaleY * zoomScaleFactor;
      const targetSx = baseScaleX * zoomScaleFactor;
      mascotSprite.scale.x = THREE.MathUtils.damp(mascotSprite.scale.x, targetSx, 5, delta);
      mascotSprite.scale.y = THREE.MathUtils.damp(mascotSprite.scale.y, targetSy, 5, delta);

      const auraSize = (isFlyingToPlanet ? 2.8 : 4.2) + Math.sin(elapsed * 2.5) * 0.18;
      auraSprite.scale.set(auraSize, auraSize, 1);
      auraMat.opacity = distSq > 0.15 ? 0.58 : 0.36;

      // Orbiting stardust sparkles around the mascot
      for (let i = 0; i < trailSprites.length; i++) {
        const s = trailSprites[i];
        const a = elapsed * (1.2 + (i % 3) * 0.35) + (i / trailCount) * Math.PI * 2;
        const r = (isFlyingToPlanet ? 0.85 : 1.35) + (i % 2) * 0.25;
        s.position.set(
          Math.cos(a) * r - dx * 0.12 * (i % 4),
          Math.sin(a * 1.3) * r * 0.65 - 0.15,
          -0.25 - (i % 3) * 0.15,
        );
      }
    },
    dispose() {
      disposed = true;
      mascotTexture?.dispose();
      mascotMat.dispose();
      auraTex.dispose();
      auraMat.dispose();
      trailTex.dispose();
      trailMat.dispose();
    },
  };
}
