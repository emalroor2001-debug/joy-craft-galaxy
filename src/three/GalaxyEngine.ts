import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ALL_CELESTIAL_BODIES, SERVICE_PLANETS, type PlanetConfig } from '../data/planets';
import { createAstronautPurpleCat, type AstronautCatController } from './astronautCat';
import { createNebulaField, type NebulaFieldController } from './nebulaField';
import { buildCompositePlanet, buildSpiralArcs, type PlanetObject } from './planetBuilder';

export interface ProjectedLabel {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface GalaxyEngineCallbacks {
  onSelectPlanet: (planet: PlanetConfig) => void;
  onHoverPlanet: (planetId: string | null) => void;
  onLabelsUpdate: (labels: Record<string, ProjectedLabel>) => void;
  onMascotScreenUpdate?: (x: number, y: number, visible: boolean) => void;
  onContextLostChange?: (lost: boolean) => void;
}

// Pre-allocated math helpers outside the render loop (zero GC)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _dirVec = new THREE.Vector3();
const _rightVec = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
const _projVec = new THREE.Vector3();
const _catTargetPos = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class GalaxyEngine {
  private container: HTMLElement;
  private callbacks: GalaxyEngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private nebula: NebulaFieldController;
  private astronautCat: AstronautCatController;
  private spiralArcs: THREE.Group;
  private planets: Map<string, PlanetObject> = new Map();
  private hitProxies: THREE.Object3D[] = [];
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private clock = new THREE.Clock();

  private frameId = 0;
  private disposed = false;
  private contextLost = false;

  // Camera & Focus Transition State
  private focusedPlanetId: string | null = null;
  private hoveredPlanetId: string | null = null;
  private isTransitioning = false;
  private desiredCamPos = new THREE.Vector3(0, 3.2, 24.5);
  private desiredTarget = new THREE.Vector3(0, 0, 0);
  private overviewCamPos = new THREE.Vector3(0, 3.2, 24.5);
  private dimFactor = 1.0;
  private targetDimFactor = 1.0;
  private motionScale = 1.0;
  private spiralScaleX = 1.0;
  private spiralScaleY = 1.0;

  // Pointer interaction state
  private pointerDownPos = { x: 0, y: 0 };
  private lastHoverRaycast = 0;

  // Label projection cache
  private projectedLabels: Record<string, ProjectedLabel> = {};

  constructor(container: HTMLElement, callbacks: GalaxyEngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const aspect = width / Math.max(1, height);

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    // Scene & Fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0A0818');
    this.scene.fog = new THREE.FogExp2('#0A0818', 0.0062);

    // Mandatory Studio Environment Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Responsive Mobile-First Spiral Framing & Camera Setup
    this.camera = new THREE.PerspectiveCamera(48, aspect, 0.1, 220);
    this.applyResponsiveCameraMetrics(aspect);
    this.camera.position.copy(this.overviewCamPos);
    this.desiredCamPos.copy(this.overviewCamPos);

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 46;
    this.controls.minPolarAngle = 0.38;
    this.controls.maxPolarAngle = Math.PI * 0.66;
    this.controls.rotateSpeed = 0.72;
    this.controls.zoomSpeed = 0.85;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    this.controls.target.set(0, 0, 0);

    this.controls.addEventListener('start', () => {
      if (!this.focusedPlanetId) {
        this.isTransitioning = false;
      }
    });

    // Raycaster checks layer 1 (planet hit proxies)
    this.raycaster.layers.set(1);

    // Lighting rig
    this.setupLighting();

    // Nebula, Twinkling Stars & Shooting Stars
    this.nebula = createNebulaField(this.isSoftwareGl);
    this.scene.add(this.nebula.group);

    // Spiral Arcs
    this.spiralArcs = buildSpiralArcs(SERVICE_PLANETS);
    this.spiralArcs.scale.set(this.spiralScaleX, this.spiralScaleY, 1);
    this.scene.add(this.spiralArcs);

    // Composite Planets
    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    for (const cfg of ALL_CELESTIAL_BODIES) {
      const planetObj = buildCompositePlanet(cfg, maxAnisotropy, this.isSoftwareGl);
      this.updatePlanetSpiralPosition(planetObj, 0);
      this.scene.add(planetObj.orbitGroup);
      this.planets.set(cfg.id, planetObj);
      this.hitProxies.push(planetObj.hitProxy);
      this.projectedLabels[cfg.id] = { id: cfg.id, x: 0, y: 0, visible: false };
    }

    // 3D Astronaut Purple Cat
    this.astronautCat = createAstronautPurpleCat();
    this.scene.add(this.astronautCat.group);

    // Pre-warm shaders on GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.tick();
  }

  private applyResponsiveCameraMetrics(aspect: number): void {
    const isMobilePortrait = aspect < 0.85;
    this.camera.fov = isMobilePortrait ? 56 : aspect < 1.15 ? 50 : 45;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    if (isMobilePortrait) {
      // Narrow tall portrait: keep X compact and spread vertically so ALL 5 planets fit comfortably
      this.spiralScaleX = 0.92;
      this.spiralScaleY = 1.08;
      this.overviewCamPos.set(0, 1.8, 33.0);
    } else if (aspect < 1.15) {
      this.spiralScaleX = 1.18;
      this.spiralScaleY = 0.95;
      this.overviewCamPos.set(0, 2.4, 27.5);
    } else {
      // Desktop widescreen: expand horizontally into a sweeping 3D spiral
      this.spiralScaleX = 1.48;
      this.spiralScaleY = 0.86;
      this.overviewCamPos.set(0, 3.0, 23.5);
    }
  }

  private setupLighting(): void {
    const keyLight = new THREE.DirectionalLight('#FFE8C2', 2.35);
    keyLight.position.set(22, 18, 22);
    if (!this.isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 4;
      keyLight.shadow.camera.far = 70;
      const d = 22;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight('#C4B5FD', '#130D2E', 1.05);
    this.scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight('#8B5CF6', 1.35);
    rimLight.position.set(-20, 10, -24);
    this.scene.add(rimLight);

    const hubGlow = new THREE.PointLight('#D8B4FE', 3.4, 52, 1.2);
    hubGlow.position.set(0, 0, 0);
    this.scene.add(hubGlow);
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('webglcontextlost', this.handleContextLost);
    dom.addEventListener('webglcontextrestored', this.handleContextRestored);
    window.addEventListener('resize', this.handleResize);
  }

  private unbindEvents(): void {
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);
    window.removeEventListener('resize', this.handleResize);
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
    this.callbacks.onContextLostChange?.(true);
  };

  private handleContextRestored = () => {
    this.contextLost = false;
    this.callbacks.onContextLostChange?.(false);
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const aspect = width / Math.max(1, height);

    this.applyResponsiveCameraMetrics(aspect);
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );

    this.spiralArcs.scale.set(this.spiralScaleX, this.spiralScaleY, 1);

    if (this.focusedPlanetId) {
      this.computeFocusCameraPose(this.focusedPlanetId);
    } else if (!this.isTransitioning) {
      this.desiredCamPos.copy(this.overviewCamPos);
    }
  };

  private updateNormalizedPointer(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const now = performance.now();
    if (now - this.lastHoverRaycast < 45) return;
    this.lastHoverRaycast = now;

    this.updateNormalizedPointer(e.clientX, e.clientY);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitProxies, false);

    const nextHover = hits.length > 0 ? (hits[0].object.userData.planetId as string) : null;
    if (nextHover !== this.hoveredPlanetId) {
      this.hoveredPlanetId = nextHover;
      this.renderer.domElement.style.cursor = nextHover ? 'pointer' : 'grab';
      this.callbacks.onHoverPlanet(nextHover);
    }
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (dx * dx + dy * dy > 64) return;

    this.updateNormalizedPointer(e.clientX, e.clientY);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitProxies, false);

    if (hits.length > 0) {
      const planetId = hits[0].object.userData.planetId as string;
      const planet = this.planets.get(planetId);
      if (planet) {
        this.focusPlanet(planetId);
        this.callbacks.onSelectPlanet(planet.config);
      }
    }
  };

  public focusPlanet(planetId: string): void {
    const planet = this.planets.get(planetId);
    if (!planet) return;

    this.focusedPlanetId = planetId;
    this.isTransitioning = true;
    this.targetDimFactor = 0.44;
    this.controls.enabled = false;
    this.renderer.domElement.style.cursor = 'default';

    this.computeFocusCameraPose(planetId);
  }

  private computeFocusCameraPose(planetId: string): void {
    const planet = this.planets.get(planetId);
    if (!planet) return;

    const { config, worldPosition } = planet;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const aspect = width / Math.max(1, height);

    if (config.isHub) {
      _dirVec.set(0.28, 0.24, 1).normalize();
    } else {
      _dirVec.copy(worldPosition);
      if (_dirVec.lengthSq() < 0.01) _dirVec.set(0, 0.2, 1);
      _dirVec.z = Math.max(4.5, _dirVec.z + 6);
      _dirVec.y = _dirVec.y * 0.25 + 1.8;
      _dirVec.normalize();
    }

    const zoomDist = config.isHub
      ? aspect < 0.9
        ? config.radius * 4.4
        : config.radius * 3.5
      : aspect < 0.9
        ? config.radius * 5.2
        : config.radius * 4.1;

    this.desiredCamPos.copy(worldPosition).addScaledVector(_dirVec, zoomDist);

    // Offset target so the planet frames cleanly opposite the RTL Arabic modal
    _rightVec.crossVectors(_upVec, _dirVec).normalize();
    if (aspect >= 0.95) {
      const lateralOffset = config.isHub ? config.radius * 1.1 : config.radius * 1.35;
      this.desiredTarget.copy(worldPosition).addScaledVector(_rightVec, lateralOffset);
      this.desiredCamPos.addScaledVector(_rightVec, lateralOffset * 0.45);
    } else {
      const verticalOffset = config.isHub ? -config.radius * 1.2 : -config.radius * 1.45;
      this.desiredTarget.copy(worldPosition).setY(worldPosition.y + verticalOffset);
    }
  }

  public returnToGalaxy(): void {
    this.focusedPlanetId = null;
    this.isTransitioning = true;
    this.targetDimFactor = 1.0;
    this.desiredCamPos.copy(this.overviewCamPos);
    this.desiredTarget.set(0, 0, 0);
    this.controls.enabled = true;
  }

  public resetOverviewCamera(): void {
    this.returnToGalaxy();
  }

  private updatePlanetSpiralPosition(planet: PlanetObject, elapsed: number): void {
    const { config, baseSpiralPos, phaseOffset } = planet;
    if (!config.isHub) {
      // Gentle living harmonic float around each planet's spiral anchor so all 5 stay framed
      const driftX = Math.sin(elapsed * 0.48 + phaseOffset) * 0.34;
      const driftY = Math.cos(elapsed * 0.62 + phaseOffset * 1.3) * 0.38;
      const driftZ = Math.sin(elapsed * 0.38 + phaseOffset * 0.7) * 0.42;

      planet.orbitGroup.position.set(
        baseSpiralPos.x * this.spiralScaleX + driftX * this.motionScale,
        baseSpiralPos.y * this.spiralScaleY + driftY * this.motionScale,
        baseSpiralPos.z + driftZ * this.motionScale,
      );
    } else {
      planet.orbitGroup.position.set(0, Math.sin(elapsed * 0.5) * 0.14, 0);
    }
    planet.worldPosition.copy(planet.orbitGroup.position);
  }

  private updateProjectedLabels(): void {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    for (const [id, planet] of this.planets) {
      _projVec.copy(planet.worldPosition);
      _projVec.y += planet.config.radius * (planet.config.isHub ? 1.55 : 1.75);
      _projVec.project(this.camera);

      const inFront = _projVec.z < 1 && _projVec.z > -1;
      const x = (_projVec.x * 0.5 + 0.5) * width;
      const y = (-_projVec.y * 0.5 + 0.5) * height;
      const inBounds = x > 28 && x < width - 28 && y > 58 && y < height - 48;

      const entry = this.projectedLabels[id];
      entry.x = x;
      entry.y = y;
      entry.visible = inFront && inBounds && !this.focusedPlanetId;
    }

    this.callbacks.onLabelsUpdate(this.projectedLabels);

    if (this.callbacks.onMascotScreenUpdate) {
      _projVec.copy(this.astronautCat.group.position);
      _projVec.y += 1.65;
      _projVec.project(this.camera);
      const inFront = _projVec.z < 1 && _projVec.z > -1;
      const mx = (_projVec.x * 0.5 + 0.5) * width;
      const my = (-_projVec.y * 0.5 + 0.5) * height;
      this.callbacks.onMascotScreenUpdate(mx, my, inFront && !this.focusedPlanetId);
    }
  }

  private tick = () => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    if (!this.contextLost) {
      const targetMotion = this.focusedPlanetId ? 0.1 : 1.0;
      this.motionScale = THREE.MathUtils.damp(this.motionScale, targetMotion, 4.5, delta);

      for (const [id, planet] of this.planets) {
        this.updatePlanetSpiralPosition(planet, elapsed);
        planet.spinGroup.rotation.y += planet.config.rotationSpeed * delta;

        if (planet.moonPivot) {
          planet.moonPivot.rotation.y += (planet.config.isHub ? 0.35 : 0.72) * delta;
        }

        const isHighlighted = id === this.hoveredPlanetId || id === this.focusedPlanetId;
        planet.hoverAmount = THREE.MathUtils.damp(
          planet.hoverAmount,
          isHighlighted ? 1 : 0,
          7,
          delta,
        );

        const baseAtmo = planet.config.isHub ? 1.15 : planet.config.id === 'cinema' ? 1.25 : 0.95;
        planet.atmosphereMat.uniforms.uIntensity.value = baseAtmo + planet.hoverAmount * 0.7;

        const targetScale = 1 + planet.hoverAmount * 0.08;
        planet.tiltGroup.scale.setScalar(targetScale);
      }

      // Astronaut Purple Cat smoothly flies toward the selected planet (or floats near hub)
      const focusedPlanet = this.focusedPlanetId ? this.planets.get(this.focusedPlanetId) : null;
      if (focusedPlanet) {
        _catTargetPos.copy(focusedPlanet.worldPosition);
        this.astronautCat.update(delta, elapsed, _catTargetPos, !focusedPlanet.config.isHub);
      } else {
        _catTargetPos.set(0, 0, 0);
        this.astronautCat.update(delta, elapsed, _catTargetPos, false);
      }

      // Nebula + Shooting Stars
      this.dimFactor = THREE.MathUtils.damp(this.dimFactor, this.targetDimFactor, 4.5, delta);
      this.nebula.update(delta, elapsed, this.dimFactor);

      // Smooth exponential damping camera transitions
      if (this.focusedPlanetId) {
        this.computeFocusCameraPose(this.focusedPlanetId);
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.desiredCamPos.x, 4.4, delta);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.desiredCamPos.y, 4.4, delta);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.desiredCamPos.z, 4.4, delta);

        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.desiredTarget.x, 4.8, delta);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.desiredTarget.y, 4.8, delta);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.desiredTarget.z, 4.8, delta);
        this.camera.lookAt(this.controls.target);
      } else if (this.isTransitioning) {
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.desiredCamPos.x, 4.4, delta);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.desiredCamPos.y, 4.4, delta);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.desiredCamPos.z, 4.4, delta);

        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.desiredTarget.x, 4.8, delta);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.desiredTarget.y, 4.8, delta);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.desiredTarget.z, 4.8, delta);
        this.controls.update();

        const distCam = _vec3A.copy(this.camera.position).distanceTo(this.desiredCamPos);
        const distTarget = _vec3B.copy(this.controls.target).distanceTo(this.desiredTarget);
        if (distCam < 0.08 && distTarget < 0.05) {
          this.isTransitioning = false;
        }
      } else {
        this.controls.update();
      }

      this.renderer.render(this.scene, this.camera);
      this.updateProjectedLabels();
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.unbindEvents();
    this.controls.dispose();
    this.nebula.dispose();
    this.astronautCat.dispose();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh || (obj as THREE.Line).isLine) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          if (!mat) continue;
          const std = mat as THREE.MeshStandardMaterial;
          std.map?.dispose();
          std.bumpMap?.dispose();
          mat.dispose();
        }
      }
    });

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
