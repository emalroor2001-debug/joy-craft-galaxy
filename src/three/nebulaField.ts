import * as THREE from 'three';
import { createSoftGlowTexture } from './proceduralTextures';

export interface NebulaFieldController {
  group: THREE.Group;
  update: (delta: number, elapsed: number, dimFactor: number) => void;
  dispose: () => void;
}

interface ShootingStar {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  progress: number;
  duration: number;
  cooldown: number;
  startPos: THREE.Vector3;
  dir: THREE.Vector3;
  speed: number;
}

export function createNebulaField(isSoftwareGl: boolean): NebulaFieldController {
  const group = new THREE.Group();

  // 1. Twinkling Cosmic Starfield (ShaderMaterial with circular soft glow)
  const starCount = isSoftwareGl ? 900 : 1900;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);
  const starPhases = new Float32Array(starCount);

  const starPalette = [
    new THREE.Color('#FFFFFF'),
    new THREE.Color('#E9D5FF'),
    new THREE.Color('#BAE6FD'),
    new THREE.Color('#FDE68A'),
    new THREE.Color('#FBCFE8'),
  ];

  for (let i = 0; i < starCount; i++) {
    const r = 38 + Math.random() * 88;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi) * 0.78;
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const col = starPalette[Math.floor(Math.random() * starPalette.length)];
    starColors[i * 3] = col.r;
    starColors[i * 3 + 1] = col.g;
    starColors[i * 3 + 2] = col.b;

    starSizes[i] = 1.4 + Math.random() * 3.4;
    starPhases[i] = Math.random() * Math.PI * 2;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));

  const starMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDim: { value: 1 },
      uPixelRatio: { value: isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2) },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vColor = aColor;
        vTwinkle = 0.52 + 0.48 * sin(uTime * 2.1 + aPhase);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (185.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uDim;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float alpha = smoothstep(0.5, 0.04, d) * vTwinkle * uDim;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const starsPoints = new THREE.Points(starGeo, starMat);
  group.add(starsPoints);

  // 2. Volumetric Glowing Purple, Magenta & Warm Gold Nebula Clouds
  const cloudTexture = createSoftGlowTexture('rgba(255,255,255,0.72)', 'rgba(196,181,253,0.28)');
  const cloudCount = isSoftwareGl ? 180 : 320;
  const cloudPositions = new Float32Array(cloudCount * 3);
  const cloudColors = new Float32Array(cloudCount * 3);

  const purpleNebula = new THREE.Color('#7C3AED');
  const lavenderNebula = new THREE.Color('#C084FC');
  const goldNebula = new THREE.Color('#F59E0B');
  const roseNebula = new THREE.Color('#EC4899');

  for (let i = 0; i < cloudCount; i++) {
    const arm = i % 2;
    const t = Math.random();
    const radius = 3.8 + t * 28;
    const spiralAngle = arm * Math.PI + t * 3.6 + (Math.random() - 0.5) * 1.45;
    const spreadY = (Math.random() - 0.5) * (4.2 + t * 9.0);

    cloudPositions[i * 3] = Math.cos(spiralAngle) * radius;
    cloudPositions[i * 3 + 1] = spreadY - (t - 0.5) * 2.5;
    cloudPositions[i * 3 + 2] = Math.sin(spiralAngle) * radius - 4;

    const pick = Math.random();
    const c =
      pick < 0.42
        ? purpleNebula
        : pick < 0.68
          ? lavenderNebula
          : pick < 0.88
            ? goldNebula
            : roseNebula;

    cloudColors[i * 3] = c.r;
    cloudColors[i * 3 + 1] = c.g;
    cloudColors[i * 3 + 2] = c.b;
  }

  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute('position', new THREE.BufferAttribute(cloudPositions, 3));
  cloudGeo.setAttribute('color', new THREE.BufferAttribute(cloudColors, 3));

  const baseCloudOpacity = 0.25;
  const cloudMat = new THREE.PointsMaterial({
    size: isSoftwareGl ? 10 : 12.5,
    map: cloudTexture,
    vertexColors: true,
    transparent: true,
    opacity: baseCloudOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const nebulaClouds = new THREE.Points(cloudGeo, cloudMat);
  nebulaClouds.rotation.z = 0.16;
  nebulaClouds.rotation.x = -0.06;
  group.add(nebulaClouds);

  // 3. Fine Cosmic Stardust Spiral Stream
  const dustTexture = createSoftGlowTexture('rgba(255,255,255,0.95)', 'rgba(253,230,138,0.38)');
  const dustCount = isSoftwareGl ? 340 : 680;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustColors = new Float32Array(dustCount * 3);

  for (let i = 0; i < dustCount; i++) {
    const t = Math.random();
    const angle = Math.random() * Math.PI * 2;
    const r = 3.5 + t * 18 + (Math.random() - 0.5) * 2.4;
    dustPositions[i * 3] = Math.cos(angle) * r;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
    dustPositions[i * 3 + 2] = Math.sin(angle) * r;

    const c = Math.random() > 0.35 ? lavenderNebula : goldNebula;
    dustColors[i * 3] = c.r;
    dustColors[i * 3 + 1] = c.g;
    dustColors[i * 3 + 2] = c.b;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));

  const baseDustOpacity = 0.52;
  const dustMat = new THREE.PointsMaterial({
    size: 0.42,
    map: dustTexture,
    vertexColors: true,
    transparent: true,
    opacity: baseDustOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const stardust = new THREE.Points(dustGeo, dustMat);
  stardust.rotation.z = 0.14;
  group.add(stardust);

  // 4. Shooting Stars Pool (pre-allocated luminous streaks, zero GC)
  const shootingStarGeo = new THREE.CylinderGeometry(0.01, 0.075, 4.6, 6);
  shootingStarGeo.rotateX(Math.PI / 2);

  const shootingStars: ShootingStar[] = [];
  const starStreakCount = isSoftwareGl ? 3 : 5;
  for (let i = 0; i < starStreakCount; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? '#FDE68A' : '#E9D5FF',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(shootingStarGeo, mat);
    mesh.visible = false;
    group.add(mesh);

    shootingStars.push({
      mesh,
      mat,
      active: false,
      progress: 0,
      duration: 1.1,
      cooldown: 0.8 + i * 1.4,
      startPos: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      speed: 28,
    });
  }

  const spawnShootingStar = (s: ShootingStar) => {
    const side = Math.random() > 0.5 ? 1 : -1;
    s.startPos.set(
      side * (16 + Math.random() * 18),
      8 + Math.random() * 14,
      -12 - Math.random() * 18,
    );
    s.dir
      .set(-side * (0.75 + Math.random() * 0.4), -0.45 - Math.random() * 0.3, 0.15)
      .normalize();
    s.duration = 0.85 + Math.random() * 0.65;
    s.speed = 32 + Math.random() * 18;
    s.progress = 0;
    s.active = true;
    s.mesh.position.copy(s.startPos);
    s.mesh.lookAt(
      s.startPos.x + s.dir.x,
      s.startPos.y + s.dir.y,
      s.startPos.z + s.dir.z,
    );
    s.mesh.visible = true;
  };

  return {
    group,
    update(delta: number, elapsed: number, dimFactor: number) {
      starMat.uniforms.uTime.value = elapsed;
      starMat.uniforms.uDim.value = dimFactor;
      cloudMat.opacity = baseCloudOpacity * dimFactor;
      dustMat.opacity = baseDustOpacity * dimFactor;

      nebulaClouds.rotation.y = elapsed * 0.008;
      stardust.rotation.y = elapsed * 0.015;

      // Update Shooting Stars
      for (const s of shootingStars) {
        if (!s.active) {
          s.cooldown -= delta;
          if (s.cooldown <= 0) {
            spawnShootingStar(s);
          }
        } else {
          s.progress += delta / s.duration;
          if (s.progress >= 1) {
            s.active = false;
            s.mesh.visible = false;
            s.mat.opacity = 0;
            s.cooldown = 1.6 + Math.random() * 3.8;
          } else {
            s.mesh.position.addScaledVector(s.dir, s.speed * delta);
            const fade = Math.sin(s.progress * Math.PI);
            s.mat.opacity = fade * 0.92 * dimFactor;
          }
        }
      }
    },
    dispose() {
      starGeo.dispose();
      starMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      cloudTexture.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      dustTexture.dispose();
      shootingStarGeo.dispose();
      for (const s of shootingStars) {
        s.mat.dispose();
      }
    },
  };
}
