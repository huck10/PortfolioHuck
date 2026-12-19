import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { createAfterDraw, detectSoftwareWebGL, prefersReducedMotion } from '../lib/webgl';

type FinishMode = 'obsidian-amber' | 'titanium' | 'blueprint';
type CameraPreset = 'hero' | 'top' | 'detail';

const FINISH_OPTIONS: { id: FinishMode; label: string; swatch: string }[] = [
  { id: 'obsidian-amber', label: 'Obsidian & Amber', swatch: '#E5A93C' },
  { id: 'titanium', label: 'Brushed Titanium', swatch: '#B8C0CC' },
  { id: 'blueprint', label: 'Blueprint Wire', swatch: '#64A8E0' },
];

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  hero: { pos: [5.4, 3.1, 6.2], target: [0, 0.15, 0] },
  top: { pos: [0.01, 8.6, 0.9], target: [0, 0, 0] },
  detail: { pos: [3.2, 1.3, 3.3], target: [0, 0.25, 0] },
};

// Pre-allocated scratch helpers (zero GC inside animation loop)
const _vec3 = new THREE.Vector3();
const _targetVec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
    grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.34)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCoordinateRingTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const outerR = size * 0.46;

    ctx.strokeStyle = 'rgba(229, 169, 60, 0.48)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(243, 241, 237, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR - 18, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 72; i += 1) {
      const angle = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      const inner = major ? outerR - 18 : outerR - 9;
      ctx.strokeStyle = major ? 'rgba(229, 169, 60, 0.85)' : 'rgba(243, 241, 237, 0.35)';
      ctx.lineWidth = major ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
      ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function CraftStage3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [explode, setExplode] = useState(0);
  const [finish, setFinish] = useState<FinishMode>('obsidian-amber');
  const [controlsOpen, setControlsOpen] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPreset>('hero');
  const [webglFailed, setWebglFailed] = useState(false);

  const explodeTargetRef = useRef(0);
  const finishRef = useRef<FinishMode>('obsidian-amber');
  const triggerCameraRef = useRef<((preset: CameraPreset) => void) | null>(null);
  const applyFinishRef = useRef<((mode: FinishMode) => void) | null>(null);

  useEffect(() => {
    explodeTargetRef.current = explode;
  }, [explode]);

  useEffect(() => {
    finishRef.current = finish;
    applyFinishRef.current?.(finish);
  }, [finish]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'h') {
        setControlsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x0d0d10, 1);

    const canvas = renderer.domElement;
    canvas.className = 'w-full h-full block cursor-grab active:cursor-grabbing';
    canvas.setAttribute('aria-label', 'Interactive 3D spatial engine gizmo — drag to rotate');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d0d10);
    scene.fog = new THREE.FogExp2(0x0d0d10, 0.042);

    // Procedural studio reflection map for metallic/glass PBR fidelity
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.8;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.update();

    // Balanced 3-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xbcd4f5, 0x2a241d, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe6c2, 2.35);
    keyLight.position.set(5.5, 8, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4f0, 1.1);
    rimLight.position.set(-6, 3.5, -5.5);
    scene.add(rimLight);

    const amberBounce = new THREE.PointLight(0xe5a93c, 1.4, 14, 1.6);
    amberBounce.position.set(0, -1.6, 2.4);
    scene.add(amberBounce);

    // Materials library (distinct roughness/metalness variation between adjacent parts)
    const outerMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0x202127,
      metalness: 0.9,
      roughness: 0.34,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
    });

    const accentMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0xe5a93c,
      metalness: 0.94,
      roughness: 0.2,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
    });

    const secondaryTrimMat = new THREE.MeshStandardMaterial({
      color: 0x3b3d46,
      metalness: 0.72,
      roughness: 0.56,
    });

    const coreGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4c468,
      emissive: 0xb87616,
      emissiveIntensity: 0.42,
      metalness: 0.18,
      roughness: 0.14,
      transmission: isSoftwareGl ? 0 : 0.75,
      thickness: 1.1,
      ior: 1.62,
      transparent: true,
      opacity: isSoftwareGl ? 0.88 : 1,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });

    const cageWireMat = new THREE.MeshBasicMaterial({
      color: 0xf3f1ed,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });

    const applyFinish = (mode: FinishMode) => {
      const isWire = mode === 'blueprint';
      outerMetalMat.wireframe = isWire;
      accentMetalMat.wireframe = isWire;
      secondaryTrimMat.wireframe = isWire;
      coreGlassMat.wireframe = isWire;

      if (mode === 'obsidian-amber') {
        outerMetalMat.color.setHex(0x202127);
        outerMetalMat.roughness = 0.34;
        accentMetalMat.color.setHex(0xe5a93c);
        accentMetalMat.roughness = 0.2;
        secondaryTrimMat.color.setHex(0x3b3d46);
        coreGlassMat.color.setHex(0xf4c468);
        coreGlassMat.emissive.setHex(0xb87616);
        coreGlassMat.emissiveIntensity = 0.42;
        cageWireMat.color.setHex(0xf3f1ed);
        cageWireMat.opacity = 0.28;
      } else if (mode === 'titanium') {
        outerMetalMat.color.setHex(0x8e96a3);
        outerMetalMat.roughness = 0.24;
        accentMetalMat.color.setHex(0xe2e6ec);
        accentMetalMat.roughness = 0.16;
        secondaryTrimMat.color.setHex(0x4b515c);
        coreGlassMat.color.setHex(0xa8c6f0);
        coreGlassMat.emissive.setHex(0x2e5082);
        coreGlassMat.emissiveIntensity = 0.38;
        cageWireMat.color.setHex(0xe2e6ec);
        cageWireMat.opacity = 0.32;
      } else {
        outerMetalMat.color.setHex(0x4e8ec4);
        outerMetalMat.roughness = 0.4;
        accentMetalMat.color.setHex(0x8ec5f5);
        accentMetalMat.roughness = 0.3;
        secondaryTrimMat.color.setHex(0x356898);
        coreGlassMat.color.setHex(0xe5a93c);
        coreGlassMat.emissive.setHex(0xe5a93c);
        coreGlassMat.emissiveIntensity = 0.55;
        cageWireMat.color.setHex(0x9ed0fc);
        cageWireMat.opacity = 0.55;
      }
    };
    applyFinishRef.current = applyFinish;

    // Grounded contact shadow & coordinate compass ring (subtle offset >= 0.02 on Y)
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(7.2, 7.2);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.position.y = -2.18;
    scene.add(shadowPlane);

    const dialTex = createCoordinateRingTexture();
    dialTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const dialGeo = new THREE.PlaneGeometry(6.2, 6.2);
    dialGeo.rotateX(-Math.PI / 2);
    const dialMat = new THREE.MeshBasicMaterial({
      map: dialTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const dialPlane = new THREE.Mesh(dialGeo, dialMat);
    dialPlane.position.y = -2.12;
    scene.add(dialPlane);

    // Subtle procedural base pedestal grounded beneath the floating gizmo
    const baseGroup = new THREE.Group();
    const baseDiscGeo = new THREE.CylinderGeometry(2.35, 2.65, 0.14, 48);
    const baseDisc = new THREE.Mesh(baseDiscGeo, outerMetalMat);
    baseDisc.position.y = -2.1;
    baseDisc.receiveShadow = true;
    baseGroup.add(baseDisc);

    const baseTrimGeo = new THREE.TorusGeometry(2.34, 0.032, 12, 64);
    baseTrimGeo.rotateX(Math.PI / 2);
    const baseTrim = new THREE.Mesh(baseTrimGeo, accentMetalMat);
    baseTrim.position.y = -2.03;
    baseGroup.add(baseTrim);
    scene.add(baseGroup);

    // Composite 10-part procedural 3D Spatial Engine Gizmo
    const artifactRoot = new THREE.Group();
    artifactRoot.position.y = 0.2;
    scene.add(artifactRoot);

    // 1. Outer gimbal ring + 4 machined mounting lugs
    const outerGimbalGroup = new THREE.Group();
    const outerRingGeo = new THREE.TorusGeometry(1.78, 0.085, 20, 72);
    const outerRing = new THREE.Mesh(outerRingGeo, outerMetalMat);
    outerRing.castShadow = true;
    outerRing.receiveShadow = true;
    outerGimbalGroup.add(outerRing);

    const lugGeo = new THREE.BoxGeometry(0.24, 0.22, 0.24);
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2;
      const lug = new THREE.Mesh(lugGeo, secondaryTrimMat);
      lug.position.set(Math.cos(a) * 1.78, Math.sin(a) * 1.78, 0);
      lug.rotation.z = a;
      lug.castShadow = true;
      outerGimbalGroup.add(lug);
    }
    artifactRoot.add(outerGimbalGroup);

    // 2. Inner brushed amber azimuth ring
    const innerGimbalGroup = new THREE.Group();
    const innerRingGeo = new THREE.TorusGeometry(1.36, 0.062, 18, 64);
    const innerRing = new THREE.Mesh(innerRingGeo, accentMetalMat);
    innerRing.castShadow = true;
    innerRing.receiveShadow = true;
    innerGimbalGroup.add(innerRing);

    // Chamfered caliper arc detail
    const arcGeo = new THREE.TorusGeometry(1.48, 0.022, 10, 48, Math.PI * 0.72);
    const arcA = new THREE.Mesh(arcGeo, secondaryTrimMat);
    arcA.rotation.z = 0.4;
    innerGimbalGroup.add(arcA);
    const arcB = new THREE.Mesh(arcGeo, secondaryTrimMat);
    arcB.rotation.z = Math.PI + 0.4;
    innerGimbalGroup.add(arcB);
    artifactRoot.add(innerGimbalGroup);

    // 3. Machined cross-axis pins (top/bottom & left/right gimbal trunnions)
    const pinsGroup = new THREE.Group();
    const pinShaftGeo = new THREE.CylinderGeometry(0.036, 0.036, 3.85, 16);
    const pinCollarGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.14, 16);

    const verticalPin = new THREE.Mesh(pinShaftGeo, secondaryTrimMat);
    pinsGroup.add(verticalPin);

    const horizontalPin = new THREE.Mesh(pinShaftGeo, secondaryTrimMat);
    horizontalPin.rotation.z = Math.PI / 2;
    pinsGroup.add(horizontalPin);

    const pinOffsets: [number, number, number, number][] = [
      [0, 1.56, 0, 0],
      [0, -1.56, 0, 0],
      [1.56, 0, 0, Math.PI / 2],
      [-1.56, 0, 0, Math.PI / 2],
    ];
    for (const [px, py, pz, rz] of pinOffsets) {
      const collar = new THREE.Mesh(pinCollarGeo, accentMetalMat);
      collar.position.set(px, py, pz);
      collar.rotation.z = rz;
      pinsGroup.add(collar);
    }
    artifactRoot.add(pinsGroup);

    // 4. Sculpted crystalline icosahedral core + bevelled equatorial band
    const coreGroup = new THREE.Group();
    const coreGeo = new THREE.IcosahedronGeometry(0.76, 0);
    const coreMesh = new THREE.Mesh(coreGeo, coreGlassMat);
    coreMesh.castShadow = true;
    coreGroup.add(coreMesh);

    const coreBandGeo = new THREE.TorusGeometry(0.84, 0.028, 12, 48);
    coreBandGeo.rotateX(Math.PI / 2);
    const coreBand = new THREE.Mesh(coreBandGeo, accentMetalMat);
    coreGroup.add(coreBand);
    artifactRoot.add(coreGroup);

    // 5. Geodesic wire-cage containment shell
    const cageGeo = new THREE.IcosahedronGeometry(1.06, 1);
    const cageMesh = new THREE.Mesh(cageGeo, cageWireMat);
    artifactRoot.add(cageMesh);

    // 6. Instanced micro-beacons orbiting the outer shell
    const beaconCount = 24;
    const beaconGeo = new THREE.OctahedronGeometry(0.055, 0);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xe5a93c,
      emissive: 0xe5a93c,
      emissiveIntensity: 0.45,
      metalness: 0.75,
      roughness: 0.25,
    });
    const beacons = new THREE.InstancedMesh(beaconGeo, beaconMat, beaconCount);
    beacons.frustumCulled = false;
    const beaconAngles = new Float32Array(beaconCount * 3);
    for (let i = 0; i < beaconCount; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / beaconCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      beaconAngles[i * 3 + 0] = phi;
      beaconAngles[i * 3 + 1] = theta;
      beaconAngles[i * 3 + 2] = 2.08 + (i % 3) * 0.26;
    }
    beacons.computeBoundingSphere();
    artifactRoot.add(beacons);

    // Camera transition state (cancelled on user drag)
    let transitionActive = false;
    const desiredCamPos = new THREE.Vector3(...CAMERA_PRESETS.hero.pos);
    const desiredTarget = new THREE.Vector3(...CAMERA_PRESETS.hero.target);

    triggerCameraRef.current = (preset: CameraPreset) => {
      const cfg = CAMERA_PRESETS[preset];
      desiredCamPos.set(...cfg.pos);
      desiredTarget.set(...cfg.target);
      transitionActive = true;
    };

    const handleControlStart = () => {
      transitionActive = false;
    };
    controls.addEventListener('start', handleControlStart);

    const updateSize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();

    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
      if (!disposed) scheduleNext();
    };

    window.addEventListener('resize', updateSize, { passive: true });
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    let isVisible = true;
    let lastTime = performance.now();
    let elapsed = 0;
    let explodeCurrent = 0;

    const afterDraw = createAfterDraw(renderer.getContext(), (id) => {
      timerId = id;
    });

    const renderFrame = (dt: number) => {
      if (!reduced) elapsed += dt;

      // Smooth exponential damping for exploded assembly separation
      explodeCurrent = THREE.MathUtils.damp(explodeCurrent, explodeTargetRef.current, 6, dt);

      outerGimbalGroup.scale.setScalar(1 + explodeCurrent * 0.28);
      outerGimbalGroup.rotation.y = elapsed * 0.22;
      outerGimbalGroup.rotation.x = Math.sin(elapsed * 0.35) * 0.25 + 0.35;

      innerGimbalGroup.scale.setScalar(1 + explodeCurrent * 0.14);
      innerGimbalGroup.rotation.x = -elapsed * 0.34;
      innerGimbalGroup.rotation.z = elapsed * 0.19;

      pinsGroup.scale.setScalar(1 + explodeCurrent * 0.42);
      pinsGroup.rotation.y = elapsed * 0.22;

      coreGroup.position.y = explodeCurrent * 0.52 + Math.sin(elapsed * 1.1) * 0.08;
      coreGroup.rotation.y = elapsed * 0.52;
      coreGroup.rotation.x = elapsed * 0.31;

      cageMesh.scale.setScalar(1 + explodeCurrent * 0.56);
      cageMesh.rotation.y = -elapsed * 0.18;
      cageMesh.rotation.z = elapsed * 0.12;

      // Update floating instanced micro-beacons (zero allocations)
      for (let i = 0; i < beaconCount; i += 1) {
        const phi = beaconAngles[i * 3 + 0];
        const theta = beaconAngles[i * 3 + 1] + elapsed * 0.16;
        const r = beaconAngles[i * 3 + 2] + explodeCurrent * 0.85;
        _vec3.set(
          Math.sin(phi) * Math.cos(theta) * r,
          Math.cos(phi) * r + Math.sin(elapsed * 1.2 + i) * 0.08,
          Math.sin(phi) * Math.sin(theta) * r
        );
        _quat.setFromAxisAngle(_upAxis, elapsed + i);
        _scale.setScalar(0.85 + Math.sin(elapsed * 1.8 + i) * 0.2);
        _mat4.compose(_vec3, _quat, _scale);
        beacons.setMatrixAt(i, _mat4);
      }
      beacons.instanceMatrix.needsUpdate = true;

      dialPlane.rotation.z = elapsed * 0.06;

      // Smooth scripted camera preset transitions
      if (transitionActive) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, 5.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, 5.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, 5.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, 5.5, dt);
        _targetVec3.copy(desiredCamPos);
        if (camera.position.distanceTo(_targetVec3) < 0.03) {
          transitionActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    const scheduleNext = () => {
      if (disposed || contextLost || !isVisible) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed || contextLost || !isVisible) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      renderFrame(dt);
      scheduleNext();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible && !isVisible) {
          isVisible = true;
          lastTime = performance.now();
          scheduleNext();
        } else {
          isVisible = visible;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    // Pre-warm shaders on real GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    applyFinish(finishRef.current);
    renderFrame(0.016);
    scheduleNext();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      observer.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      window.removeEventListener('resize', updateSize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      dialTex.dispose();
      dialGeo.dispose();
      dialMat.dispose();
      baseDiscGeo.dispose();
      baseTrimGeo.dispose();
      outerRingGeo.dispose();
      lugGeo.dispose();
      innerRingGeo.dispose();
      arcGeo.dispose();
      pinShaftGeo.dispose();
      pinCollarGeo.dispose();
      coreGeo.dispose();
      coreBandGeo.dispose();
      cageGeo.dispose();
      beaconGeo.dispose();

      outerMetalMat.dispose();
      accentMetalMat.dispose();
      secondaryTrimMat.dispose();
      coreGlassMat.dispose();
      cageWireMat.dispose();
      beaconMat.dispose();

      envTarget.dispose();
      renderer.dispose();

      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const handlePreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    triggerCameraRef.current?.(preset);
  };

  const handleReset = () => {
    setExplode(0);
    setFinish('obsidian-amber');
    handlePreset('hero');
  };

  return (
    <section
      aria-label="Interactive 3D showcase"
      className="py-16 sm:py-20 border-b border-white/[0.08]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[#F3F1ED]">
              Interactive 3D Viewport
            </h2>
            <p className="text-sm text-[#A8A49C] max-w-xl">
              Drag to orbit 360°, scroll to zoom, and separate the procedural engine gizmo to inspect
              its geometry, materials, and lighting rig.
            </p>
          </div>
          <p className="text-xs font-mono text-[#8A8680] shrink-0">
            Real-time WebGL · Procedural Geometry
          </p>
        </ScrollReveal>

        <div className="relative h-[430px] sm:h-[500px] lg:h-[540px] w-full rounded-xl overflow-hidden border border-white/[0.1] bg-[#0D0D10]">
          {/* Isolated WebGL canvas container (no sibling React HUD inside this ref) */}
          <div ref={mountRef} className="w-full h-full" />

          {webglFailed && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0D0D10]">
              <p className="font-display text-xl text-[#F3F1ED]">3D Viewport Unavailable</p>
              <p className="text-sm text-[#A8A49C] mt-2 max-w-sm">
                WebGL is disabled or unsupported in this browser. Your interactive portfolio works
                normally without it.
              </p>
            </div>
          )}

          {/* Minimal static top-left label */}
          <div className="pointer-events-none absolute top-4 left-4 px-3 py-1.5 rounded-md bg-[#0A0A0B]/82 border border-white/[0.08] text-xs text-[#A8A49C]">
            Spatial Gimbal Assembly
            <span className="mx-2 text-[#6E6B66]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#F3F1ED]">Drag to orbit</span>
          </div>

          {/* Unified collapsible bottom control dock (solid rgba — no backdrop-filter over WebGL) */}
          {!webglFailed && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center w-[min(860px,94%)] pointer-events-none">
              <button
                type="button"
                onClick={() => setControlsOpen((prev) => !prev)}
                className="pointer-events-auto mb-1.5 min-h-[28px] px-3 py-1 rounded-md bg-[#121215]/92 border border-white/[0.12] text-[11px] font-medium text-[#A8A49C] hover:text-[#F3F1ED] inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
              >
                {controlsOpen ? (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>Hide Controls</span>
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    <span>Show Controls</span>
                  </>
                )}
              </button>

              <div
                className={`pointer-events-auto w-full rounded-lg bg-[#121215]/94 border border-white/[0.12] px-4 py-3 transition-all duration-200 ${
                  controlsOpen
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-6 pointer-events-none h-0 overflow-hidden py-0 border-0'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                  {/* Exploded view slider */}
                  <div className="flex items-center gap-3 min-w-[200px]">
                    <label
                      htmlFor="gizmo-explode"
                      className="text-xs font-medium text-[#A8A49C] whitespace-nowrap shrink-0"
                    >
                      Explode
                    </label>
                    <input
                      id="gizmo-explode"
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={explode}
                      onChange={(e) => setExplode(Number(e.target.value))}
                      className="flex-1 accent-[#E5A93C] cursor-pointer"
                    />
                    <span className="font-mono text-xs text-[#F3F1ED] tabular-nums w-9 text-right">
                      {Math.round(explode * 100)}%
                    </span>
                  </div>

                  {/* Finish swatches */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {FINISH_OPTIONS.map((opt) => {
                      const active = finish === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFinish(opt.id)}
                          aria-pressed={active}
                          className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                            active
                              ? 'bg-[#E5A93C] text-[#0A0A0B]'
                              : 'bg-white/[0.04] text-[#A8A49C] hover:text-[#F3F1ED] hover:bg-white/[0.08]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="w-2.5 h-2.5 rounded-full border border-black/30 shrink-0"
                            style={{ backgroundColor: opt.swatch }}
                          />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Camera presets & reset */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {(['hero', 'top', 'detail'] as CameraPreset[]).map((preset) => {
                      const active = activePreset === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handlePreset(preset)}
                          aria-pressed={active}
                          className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C] ${
                            active
                              ? 'bg-white/[0.14] text-[#F3F1ED]'
                              : 'text-[#A8A49C] hover:text-[#F3F1ED] hover:bg-white/[0.06]'
                          }`}
                        >
                          {preset}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleReset}
                      aria-label="Reset 3D viewport"
                      className="min-h-[34px] w-[34px] inline-flex items-center justify-center rounded-md border border-white/[0.1] text-[#A8A49C] hover:text-[#E5A93C] hover:border-[#E5A93C]/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
