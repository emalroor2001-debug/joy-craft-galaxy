import * as THREE from 'three';
import type { PlanetConfig } from '../data/planets';
import { createPlanetTextures, createRingTexture } from './proceduralTextures';

export interface PlanetObject {
  config: PlanetConfig;
  orbitGroup: THREE.Group;
  tiltGroup: THREE.Group;
  spinGroup: THREE.Group;
  hitProxy: THREE.Mesh;
  atmosphereMat: THREE.ShaderMaterial;
  moonPivot?: THREE.Group;
  worldPosition: THREE.Vector3;
  baseSpiralPos: THREE.Vector3;
  phaseOffset: number;
  hoverAmount: number;
}

function createFresnelAtmosphereMaterial(rimHex: string, intensity = 0.85): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(rimHex) },
      uIntensity: { value: intensity },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vec3 viewDir = normalize(vViewPosition);
        float rim = 1.0 - max(0.0, dot(viewDir, vNormal));
        float glow = pow(rim, 2.6) * uIntensity;
        gl_FragColor = vec4(uColor, glow);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}

export function buildCompositePlanet(
  config: PlanetConfig,
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): PlanetObject {
  const orbitGroup = new THREE.Group();
  const tiltGroup = new THREE.Group();
  const spinGroup = new THREE.Group();

  orbitGroup.add(tiltGroup);
  tiltGroup.add(spinGroup);

  tiltGroup.rotation.z = config.axialTilt;
  tiltGroup.rotation.x = config.isHub ? 0.24 : 0.16;

  // 1. Primary Planetary Sphere with procedural PBR map + bump map
  const segments = isSoftwareGl ? 36 : 56;
  const sphereGeo = new THREE.SphereGeometry(config.radius, segments, segments);
  const { map, bumpMap } = createPlanetTextures(config, maxAnisotropy, isSoftwareGl);

  const sphereMat = new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: config.isHub ? 0.045 : 0.06,
    roughness: config.roughness,
    metalness: config.metalness,
    emissive: new THREE.Color(config.primaryColor),
    emissiveIntensity: config.isHub ? 0.25 : config.id === 'cinema' ? 0.3 : 0.18,
  });

  const bodyMesh = new THREE.Mesh(sphereGeo, sphereMat);
  bodyMesh.castShadow = !isSoftwareGl;
  bodyMesh.receiveShadow = !isSoftwareGl;
  spinGroup.add(bodyMesh);

  // 2. Atmospheric Fresnel Rim Glow Shell
  const atmoGeo = new THREE.SphereGeometry(config.radius * 1.1, segments, segments);
  const atmosphereMat = createFresnelAtmosphereMaterial(
    config.rimColor,
    config.isHub ? 1.15 : config.id === 'cinema' ? 1.25 : 0.95,
  );
  const atmoMesh = new THREE.Mesh(atmoGeo, atmosphereMat);
  atmoMesh.renderOrder = 2;
  spinGroup.add(atmoMesh);

  // 3. Outer Soft Halo Aura Shell (BackSide atmospheric bleed)
  const outerHaloGeo = new THREE.SphereGeometry(config.radius * 1.2, 28, 28);
  const outerHaloMat = new THREE.MeshBasicMaterial({
    color: config.highlightColor,
    transparent: true,
    opacity: config.isHub ? 0.13 : 0.1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.BackSide,
  });
  const outerHaloMesh = new THREE.Mesh(outerHaloGeo, outerHaloMat);
  spinGroup.add(outerHaloMesh);

  // 4. Planetary Rings
  if (config.hasRing) {
    const innerR = config.isHub ? config.radius * 1.38 : config.radius * 1.42;
    const outerR = config.isHub ? config.radius * 2.48 : config.radius * 2.15;
    const ringGeo = new THREE.RingGeometry(innerR, outerR, isSoftwareGl ? 64 : 112);

    const pos = ringGeo.attributes.position;
    const uv = ringGeo.attributes.uv;
    const v3 = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      const u = (v3.x / outerR) * 0.5 + 0.5;
      const v = (v3.y / outerR) * 0.5 + 0.5;
      uv.setXY(i, u, v);
    }

    const ringTexture = createRingTexture(
      config.ringColor || config.primaryColor,
      config.highlightColor,
      maxAnisotropy,
    );
    const ringMat = new THREE.MeshStandardMaterial({
      map: ringTexture,
      transparent: true,
      opacity: config.isHub ? 0.9 : 0.94,
      roughness: config.isHub ? 0.35 : 0.7,
      metalness: config.isHub ? 0.25 : 0.42,
      emissive: new THREE.Color(config.ringColor || config.primaryColor),
      emissiveIntensity: config.isHub ? 0.36 : 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.renderOrder = 3;
    tiltGroup.add(ringMesh);

    const rimTorusGeo = new THREE.TorusGeometry(
      config.isHub ? config.radius * 1.98 : config.radius * 1.8,
      config.isHub ? 0.032 : 0.022,
      10,
      isSoftwareGl ? 64 : 100,
    );
    const rimTorusMat = new THREE.MeshStandardMaterial({
      color: config.highlightColor,
      emissive: new THREE.Color(config.highlightColor),
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.65,
      transparent: true,
      opacity: 0.68,
    });
    const rimTorus = new THREE.Mesh(rimTorusGeo, rimTorusMat);
    rimTorus.rotation.x = Math.PI / 2;
    tiltGroup.add(rimTorus);
  } else {
    const haloRingGeo = new THREE.TorusGeometry(config.radius * 1.44, 0.016, 8, 64);
    const haloRingMat = new THREE.MeshBasicMaterial({
      color: config.rimColor,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
    });
    const haloRing = new THREE.Mesh(haloRingGeo, haloRingMat);
    haloRing.rotation.x = Math.PI / 2 + 0.25;
    tiltGroup.add(haloRing);
  }

  // 5. Companion Moonlet(s)
  let moonPivot: THREE.Group | undefined;
  if (config.hasMoon) {
    moonPivot = new THREE.Group();
    const moonCount = config.isHub ? 2 : 1;
    for (let m = 0; m < moonCount; m++) {
      const mRadius = config.isHub ? 0.18 + m * 0.06 : config.radius * 0.22;
      const mDist = config.isHub ? config.radius * (1.82 + m * 0.52) : config.radius * 1.76;
      const moonGeo = new THREE.SphereGeometry(mRadius, 20, 20);
      const moonMat = new THREE.MeshStandardMaterial({
        color: config.moonColor || config.highlightColor,
        roughness: 0.45,
        metalness: 0.25,
        emissive: new THREE.Color(config.moonColor || config.highlightColor),
        emissiveIntensity: 0.26,
      });
      const moonMesh = new THREE.Mesh(moonGeo, moonMat);
      const angle = m * Math.PI * 1.1;
      moonMesh.position.set(
        Math.cos(angle) * mDist,
        (m === 0 ? 0.16 : -0.22) * config.radius,
        Math.sin(angle) * mDist,
      );
      moonPivot.add(moonMesh);
    }
    tiltGroup.add(moonPivot);
  }

  // 6. Invisible Raycast Hit Proxy (generous touch tap target)
  const proxyGeo = new THREE.SphereGeometry(config.radius * 1.65, 16, 16);
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitProxy = new THREE.Mesh(proxyGeo, proxyMat);
  hitProxy.layers.set(1);
  hitProxy.userData.planetId = config.id;
  orbitGroup.add(hitProxy);

  const baseSpiralPos = new THREE.Vector3(
    config.spiralPos[0],
    config.spiralPos[1],
    config.spiralPos[2],
  );
  orbitGroup.position.copy(baseSpiralPos);

  return {
    config,
    orbitGroup,
    tiltGroup,
    spinGroup,
    hitProxy,
    atmosphereMat,
    moonPivot,
    worldPosition: baseSpiralPos.clone(),
    baseSpiralPos,
    phaseOffset: config.initialAngle,
    hoverAmount: 0,
  };
}

export function buildSpiralArcs(planets: PlanetConfig[]): THREE.Group {
  const group = new THREE.Group();

  // Subtle glowing concentric galactic halo rings around the hub
  const radii = [5.2, 7.6, 10.2];
  for (let i = 0; i < radii.length; i++) {
    const r = radii[i];
    const pts: THREE.Vector3[] = [];
    const segs = 128;
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.42, Math.sin(a) * r * 0.55));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: i === 1 ? '#FDE68A' : '#A78BFA',
      transparent: true,
      opacity: 0.14,
    });
    const loop = new THREE.Line(geo, mat);
    loop.rotation.z = (i - 1) * 0.18;
    group.add(loop);
  }

  // Smooth glowing spiral connecting the 5 planets in space
  if (planets.length > 1) {
    const curvePts = planets.map((p) => new THREE.Vector3(...p.spiralPos));
    const curve = new THREE.CatmullRomCurve3(curvePts, false, 'centripetal', 0.5);
    const tubePts = curve.getPoints(96);
    const spiralGeo = new THREE.BufferGeometry().setFromPoints(tubePts);
    const spiralMat = new THREE.LineBasicMaterial({
      color: '#C4B5FD',
      transparent: true,
      opacity: 0.22,
    });
    group.add(new THREE.Line(spiralGeo, spiralMat));
  }

  return group;
}
