import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Camera, MapPin, Pause, Play, RefreshCw, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { createAfterDraw, detectSoftwareWebGL, prefersReducedMotion } from '../lib/webgl';

type ShadingMode = 'lit' | 'clay' | 'wireframe' | 'compare';
type TimeMode = 'day' | 'sunset' | 'night';

interface LandmarkSpec {
  id: string;
  label: string;
  tag: string;
  note: string;
  pinPos: [number, number, number];
  camPos: [number, number, number];
  camTarget: [number, number, number];
}

const LANDMARKS: LandmarkSpec[] = [
  {
    id: 'monument',
    label: 'Monument Plaza',
    tag: 'Focal Mass',
    note: 'Stepped civic plinth modeled from primitives with chamfered proportions and a raised tile border, grounding sightlines inspired by Naga City’s Barlin Square.',
    pinPos: [0, 2.35, 0.35],
    camPos: [5.4, 4.4, 6.2],
    camTarget: [0, 1.0, 0.35],
  },
  {
    id: 'shop',
    label: 'Corner Shop',
    tag: 'Modular Kit',
    note: 'Reusable window grid and awning strips attached to a boxy terracotta body. Windows switch to emissive warm glass in Sunset and Night presets.',
    pinPos: [-1.55, 2.95, -1.9],
    camPos: [-6.4, 4.5, 4.6],
    camTarget: [-1.4, 1.4, -1.9],
  },
  {
    id: 'lamps',
    label: 'Streetlamps',
    tag: 'Dynamic Light',
    note: 'Four low-poly iron posts paired with warm PointLights that fade on automatically during Sunset and Night to showcase real-time local lighting.',
    pinPos: [1.55, 1.85, 1.85],
    camPos: [6.8, 3.8, 6.9],
    camTarget: [1.2, 0.9, 1.4],
  },
  {
    id: 'jeepney',
    label: 'Jeepney Loop',
    tag: 'Trapiko Study',
    note: 'Four perimeter vehicles inspired by Trapiko follow a looping spline around the crosswalks. Click any moving vehicle directly to make it hop.',
    pinPos: [-1.2, 1.15, 4.45],
    camPos: [6.2, 5.1, 12.2],
    camTarget: [0, 0.4, 3.2],
  },
];

const DEFAULT_CAM_POS: [number, number, number] = [13.5, 10.2, 14.5];
const DEFAULT_CAM_TARGET: [number, number, number] = [0, 0.7, 0];

// Zero-GC scratch helpers
const _pointerNdc = new THREE.Vector2();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _projVec = new THREE.Vector3();

interface CraftStage3DProps {
  onToast?: (msg: string) => void;
}

function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Matte asphalt base
    ctx.fillStyle = '#3B3A37';
    ctx.fillRect(0, 0, size, size);

    // Subtle aggregate grain
    for (let i = 0; i < 6000; i += 1) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const v = 46 + Math.floor(Math.random() * 28);
      ctx.fillStyle = `rgba(${v},${v},${v - 2},0.35)`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Road perimeter rectangle markings
    const m = 66;
    ctx.strokeStyle = 'rgba(242, 239, 233, 0.55)';
    ctx.lineWidth = 5;
    ctx.setLineDash([22, 18]);
    ctx.strokeRect(m, m, size - m * 2, size - m * 2);
    ctx.setLineDash([]);

    // Zebra crosswalks on 4 sides
    ctx.fillStyle = 'rgba(242, 239, 233, 0.75)';
    const drawStripesH = (cx: number, cy: number) => {
      for (let i = -3; i <= 3; i += 1) {
        ctx.fillRect(cx + i * 11 - 3, cy - 16, 6, 32);
      }
    };
    const drawStripesV = (cx: number, cy: number) => {
      for (let i = -3; i <= 3; i += 1) {
        ctx.fillRect(cx - 16, cy + i * 11 - 3, 32, 6);
      }
    };
    drawStripesH(size / 2, m);
    drawStripesH(size / 2, size - m);
    drawStripesV(m, size / 2);
    drawStripesV(size - m, size / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPlazaTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#554E48';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#CFC8BA';
    ctx.lineWidth = 10;
    const step = 64;
    for (let i = 0; i <= size; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 18, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(20, 19, 17, 0.28)');
    grad.addColorStop(0.55, 'rgba(20, 19, 17, 0.12)');
    grad.addColorStop(1, 'rgba(20, 19, 17, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface VehicleUnit {
  group: THREE.Group;
  t: number;
  speed: number;
  hopTime: number;
  laneOffset: number;
  ring: THREE.Mesh;
}

export function CraftStage3D({ onToast }: CraftStage3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const pinElsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const [shading, setShading] = useState<ShadingMode>('lit');
  const [timeMode, setTimeMode] = useState<TimeMode>('day');
  const [playing, setPlaying] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [showPins, setShowPins] = useState(true);
  const [activeLandmark, setActiveLandmark] = useState<LandmarkSpec | null>(null);
  const [splitRatio, setSplitRatio] = useState(0.5);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const shadingRef = useRef<ShadingMode>('lit');
  const timeRef = useRef<TimeMode>('day');
  const playingRef = useRef(true);
  const autoOrbitRef = useRef(false);
  const showPinsRef = useRef(true);
  const splitRef = useRef(0.5);
  const applyShadingRef = useRef<((m: ShadingMode) => void) | null>(null);
  const applyTimeRef = useRef<((t: TimeMode) => void) | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);
  const focusCamRef = useRef<((pos: [number, number, number], target: [number, number, number]) => void) | null>(null);
  const setAutoRotateRef = useRef<((enabled: boolean) => void) | null>(null);
  const captureRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    shadingRef.current = shading;
    applyShadingRef.current?.(shading);
  }, [shading]);

  useEffect(() => {
    timeRef.current = timeMode;
    applyTimeRef.current?.(timeMode);
  }, [timeMode]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
    setAutoRotateRef.current?.(autoOrbit);
  }, [autoOrbit]);

  useEffect(() => {
    showPinsRef.current = showPins;
    if (!showPins) {
      for (const el of pinElsRef.current) {
        if (el) el.style.opacity = '0';
      }
    }
  }, [showPins]);

  useEffect(() => {
    splitRef.current = splitRatio;
  }, [splitRatio]);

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
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0xe6e0d4, 1);

    const canvas = renderer.domElement;
    canvas.className = 'w-full h-full block cursor-grab active:cursor-grabbing';
    canvas.setAttribute(
      'aria-label',
      'Interactive 3D street block diorama inspired by Barlin Street and Trapiko — drag to rotate, click a vehicle to hop'
    );
    container.appendChild(canvas);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe6e0d4);
    scene.fog = new THREE.Fog(0xe6e0d4, 28, 56);

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(...DEFAULT_CAM_POS);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 10;
    controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.autoRotate = autoOrbitRef.current && !reduced;
    controls.autoRotateSpeed = 0.9;
    controls.target.set(...DEFAULT_CAM_TARGET);
    controls.update();
    setAutoRotateRef.current = (enabled: boolean) => {
      controls.autoRotate = enabled && !reduced;
    };

    // Lighting rig (modulated by Day / Sunset / Night)
    const hemiLight = new THREE.HemisphereLight(0xfff9ee, 0xc9beab, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff3dc, 1.9);
    sunLight.position.set(11, 18, 10);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -11;
    sunLight.shadow.camera.right = 11;
    sunLight.shadow.camera.top = 11;
    sunLight.shadow.camera.bottom = -11;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 42;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xc2d4ea, 0.65);
    fillLight.position.set(-10, 6, -9);
    scene.add(fillLight);

    // Track materials for Lit / Clay (Maya greybox) / Wireframe switching
    const trackedMaterials: { mat: THREE.MeshStandardMaterial; litColor: number }[] = [];
    const registerMat = (hex: number, roughness = 0.82, metalness = 0.04) => {
      const mat = new THREE.MeshStandardMaterial({ color: hex, roughness, metalness });
      trackedMaterials.push({ mat, litColor: hex });
      return mat;
    };

    const windowMat = new THREE.MeshStandardMaterial({
      color: 0x3b4858,
      roughness: 0.25,
      metalness: 0.35,
      emissive: 0xffb85c,
      emissiveIntensity: 0,
    });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xf4eee0,
      emissive: 0xffc166,
      emissiveIntensity: 0,
      roughness: 0.3,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfff8df,
      emissive: 0xffe49e,
      emissiveIntensity: 0.1,
      roughness: 0.2,
    });

    const roadTex = createRoadTexture(maxAniso);
    const plazaTex = createPlazaTileTexture(maxAniso);
    const shadowTex = createContactShadowTexture();

    const slabMat = registerMat(0xccc5b8, 0.92, 0);
    const sidewalkMat = registerMat(0xdcd6cb, 0.88, 0);
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.94,
      metalness: 0.02,
    });
    const plazaMat = new THREE.MeshStandardMaterial({
      map: plazaTex,
      roughness: 0.88,
      metalness: 0.02,
    });

    const plasterWarm = registerMat(0xe7d6c1, 0.86);
    const terracotta = registerMat(0xcf6a4f, 0.82);
    const sageTrim = registerMat(0x526b68, 0.78);
    const navyTrim = registerMat(0x333c52, 0.8);
    const roofSlate = registerMat(0x6c6862, 0.9);
    const stoneLight = registerMat(0xeae6de, 0.84);
    const bronzeMat = registerMat(0x8e6b46, 0.48, 0.55);
    const awningRed = registerMat(0xcf3a22, 0.82);
    const awningCream = registerMat(0xf0e9dc, 0.86);
    const lampMetal = registerMat(0x2d2c2a, 0.45, 0.65);
    const trunkMat = registerMat(0x6e5139, 0.94);
    const leafDark = registerMat(0x4f7349, 0.86);
    const leafMid = registerMat(0x688f54, 0.84);

    // Subtle soft ground shadow under the display slab
    const shadowGeo = new THREE.PlaneGeometry(17.5, 17.5);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const groundShadow = new THREE.Mesh(shadowGeo, shadowMat);
    groundShadow.position.y = -0.62;
    scene.add(groundShadow);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Display plinth slab (scaled like an architectural studio model)
    const geometriesToDispose: THREE.BufferGeometry[] = [shadowGeo];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometriesToDispose.push(g);
      return g;
    };

    const slabMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.6, 0.58, 11.6)), slabMat);
    slabMesh.position.y = -0.29;
    slabMesh.receiveShadow = true;
    slabMesh.castShadow = true;
    worldGroup.add(slabMesh);

    const roadMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(11.0, 11.0)), roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.y = 0.01;
    roadMesh.receiveShadow = true;
    worldGroup.add(roadMesh);

    // Central raised island plaza (Barlin-inspired monument square)
    const islandMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 0.16, 6.8)), sidewalkMat);
    islandMesh.position.y = 0.08;
    islandMesh.receiveShadow = true;
    islandMesh.castShadow = true;
    worldGroup.add(islandMesh);

    const plazaTile = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 3.4)), plazaMat);
    plazaTile.rotation.x = -Math.PI / 2;
    plazaTile.position.set(0, 0.165, 0.35);
    plazaTile.receiveShadow = true;
    worldGroup.add(plazaTile);

    // Stepped Monument Plinth
    const monGroup = new THREE.Group();
    monGroup.position.set(0, 0.16, 0.35);
    const step1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.7, 0.16, 1.7)), stoneLight);
    step1.position.y = 0.08;
    step1.castShadow = true;
    step1.receiveShadow = true;
    monGroup.add(step1);

    const step2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 0.18, 1.25)), stoneLight);
    step2.position.y = 0.25;
    step2.castShadow = true;
    monGroup.add(step2);

    const shaft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.92, 0.68)), plasterWarm);
    shaft.position.y = 0.8;
    shaft.castShadow = true;
    monGroup.add(shaft);

    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.12, 0.84)), stoneLight);
    cap.position.y = 1.3;
    cap.castShadow = true;
    monGroup.add(cap);

    const statue = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.16, 0.62, 8)), bronzeMat);
    statue.position.y = 1.66;
    statue.castShadow = true;
    monGroup.add(statue);

    const statueHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8)), bronzeMat);
    statueHead.position.y = 2.04;
    statueHead.castShadow = true;
    monGroup.add(statueHead);
    worldGroup.add(monGroup);

    // Helper for stylized buildings with recessed-look window grids & awnings
    const addBuilding = (
      x: number,
      z: number,
      w: number,
      h: number,
      d: number,
      bodyMat: THREE.MeshStandardMaterial,
      accentMat: THREE.MeshStandardMaterial,
      addAwning = false
    ) => {
      const g = new THREE.Group();
      g.position.set(x, 0.16, z);

      const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), bodyMat);
      body.position.y = h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      const cornice = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(w + 0.12, 0.14, d + 0.12)),
        accentMat
      );
      cornice.position.y = h + 0.04;
      cornice.castShadow = true;
      g.add(cornice);

      const roofInset = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(w - 0.24, 0.08, d - 0.24)),
        roofSlate
      );
      roofInset.position.y = h + 0.1;
      g.add(roofInset);

      // Rooftop water tank / AC unit
      const ac = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.26, 0.34)), stoneLight);
      ac.position.set(w * 0.2, h + 0.26, -d * 0.18);
      ac.castShadow = true;
      g.add(ac);

      // Window grid on front (+z) and side faces
      const winGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.34, 0.04));
      const rows = Math.max(1, Math.floor((h - 0.55) / 0.65));
      const cols = Math.max(2, Math.floor((w - 0.35) / 0.55));
      for (let r = 0; r < rows; r += 1) {
        const wy = 0.72 + r * 0.64;
        for (let c = 0; c < cols; c += 1) {
          const wx = ((c + 0.5) / cols - 0.5) * (w - 0.28);
          const winF = new THREE.Mesh(winGeo, windowMat);
          winF.position.set(wx, wy, d / 2 + 0.01);
          g.add(winF);

          const winB = new THREE.Mesh(winGeo, windowMat);
          winB.position.set(wx, wy, -d / 2 - 0.01);
          g.add(winB);
        }
      }

      if (addAwning) {
        const awning = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(w * 0.92, 0.08, 0.52)),
          awningRed
        );
        awning.position.set(0, 0.64, d / 2 + 0.22);
        awning.rotation.x = 0.28;
        awning.castShadow = true;
        g.add(awning);

        const stripe = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(w * 0.3, 0.085, 0.53)),
          awningCream
        );
        stripe.position.set(0, 0.645, d / 2 + 0.22);
        stripe.rotation.x = 0.28;
        g.add(stripe);
      }

      worldGroup.add(g);
    };

    // Rear corner civic/commercial massing inspired by Naga City blocks
    addBuilding(-1.55, -2.05, 2.35, 2.65, 1.85, terracotta, navyTrim, true);
    addBuilding(1.15, -2.15, 2.45, 2.05, 1.65, plasterWarm, sageTrim, true);
    addBuilding(-2.35, 0.55, 1.25, 1.75, 2.1, plasterWarm, roofSlate, false);

    // Streetlamps around the plaza
    const lampLights: THREE.PointLight[] = [];
    const addLamp = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0.16, z);
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.045, 1.45, 8)), lampMetal);
      pole.position.y = 0.725;
      pole.castShadow = true;
      g.add(pole);

      const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.04, 0.04)), lampMetal);
      arm.position.set(0, 1.45, 0);
      g.add(arm);

      const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 10, 8)), bulbMat);
      bulb.position.set(0, 1.52, 0);
      g.add(bulb);

      const light = new THREE.PointLight(0xffb85c, 0, 5.5, 1.8);
      light.position.set(0, 1.55, 0);
      g.add(light);
      lampLights.push(light);
      worldGroup.add(g);
    };

    addLamp(-1.55, 1.85);
    addLamp(1.55, 1.85);
    addLamp(2.35, -0.55);
    addLamp(-1.55, -0.55);

    // Stylized low-poly trees
    const addTree = (x: number, z: number, scale = 1) => {
      const g = new THREE.Group();
      g.position.set(x, 0.16, z);
      g.scale.setScalar(scale);

      const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.1, 0.65, 7)), trunkMat);
      trunk.position.y = 0.325;
      trunk.castShadow = true;
      g.add(trunk);

      const c1 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.42, 0)), leafDark);
      c1.position.set(0, 0.86, 0);
      c1.castShadow = true;
      g.add(c1);

      const c2 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.3, 0)), leafMid);
      c2.position.set(0.2, 1.06, 0.12);
      c2.castShadow = true;
      g.add(c2);

      worldGroup.add(g);
    };

    addTree(2.55, 1.95, 1.05);
    addTree(2.55, 0.55, 0.82);
    addTree(-2.45, 2.35, 0.92);
    addTree(2.65, -2.55, 0.96);

    // 4 looping low-poly vehicles (including a jeepney-inspired box minibus!)
    const vehicles: VehicleUnit[] = [];
    const clickableBodies: THREE.Object3D[] = [];
    const bodyToVehicle = new Map<THREE.Object3D, VehicleUnit>();

    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 10));
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = registerMat(0x1f1e1c, 0.92, 0.05);
    const hornRingGeo = trackGeo(new THREE.RingGeometry(0.4, 0.5, 24));
    hornRingGeo.rotateX(-Math.PI / 2);

    const createVehicle = (
      hex: number,
      length: number,
      height: number,
      t: number,
      speed: number,
      laneOffset: number,
      isJeepney = false
    ) => {
      const g = new THREE.Group();
      const bodyMat = registerMat(hex, 0.42, 0.18);

      const lower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, height * 0.55, length)), bodyMat);
      lower.position.y = 0.14 + height * 0.275;
      lower.castShadow = true;
      g.add(lower);

      const cabinLen = isJeepney ? length * 0.82 : length * 0.56;
      const cabin = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.52, height * 0.48, cabinLen)),
        isJeepney ? stoneLight : bodyMat
      );
      cabin.position.set(0, 0.14 + height * 0.72, isJeepney ? -0.05 : -0.06);
      cabin.castShadow = true;
      g.add(cabin);

      if (isJeepney) {
        const roofStripe = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.54, 0.07, cabinLen * 0.96)),
          awningRed
        );
        roofStripe.position.set(0, 0.14 + height * 0.97, -0.05);
        g.add(roofStripe);
      }

      // Headlights
      const hlGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.07, 0.04));
      const hlL = new THREE.Mesh(hlGeo, headlightMat);
      hlL.position.set(-0.17, 0.26, length / 2 + 0.01);
      g.add(hlL);
      const hlR = new THREE.Mesh(hlGeo, headlightMat);
      hlR.position.set(0.17, 0.26, length / 2 + 0.01);
      g.add(hlR);

      const wheelOffsets: [number, number][] = [
        [-0.27, length * 0.3],
        [0.27, length * 0.3],
        [-0.27, -length * 0.3],
        [0.27, -length * 0.3],
      ];
      for (const [wx, wz] of wheelOffsets) {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(wx, 0.12, wz);
        g.add(w);
      }

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xcf3a22,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(hornRingGeo, ringMat);
      ring.position.y = 0.04;
      g.add(ring);

      const unit: VehicleUnit = { group: g, t, speed, hopTime: 0, laneOffset, ring };
      vehicles.push(unit);
      clickableBodies.push(lower, cabin);
      bodyToVehicle.set(lower, unit);
      bodyToVehicle.set(cabin, unit);
      worldGroup.add(g);
    };

    // Jeepney, vermilion hatchback, slate sedan, cream van
    createVehicle(0xd49a3a, 1.38, 0.68, 0.08, 0.055, 4.45, true);
    createVehicle(0xcf3a22, 0.96, 0.48, 0.34, 0.072, 4.45, false);
    createVehicle(0x3f5366, 1.06, 0.5, 0.62, 0.065, 4.45, false);
    createVehicle(0xeee8da, 1.18, 0.62, 0.85, 0.052, 4.45, false);

    // Move vehicle along rounded perimeter loop
    const positionOnLoop = (u: VehicleUnit, outPos: THREE.Vector3) => {
      const r = u.laneOffset;
      const side = r * 2;
      const p = ((u.t % 1) + 1) % 1;
      const seg = p * 4;
      let x = 0;
      let z = 0;
      let rotY = 0;

      if (seg < 1) {
        x = -r + seg * side;
        z = r;
        rotY = Math.PI / 2;
      } else if (seg < 2) {
        x = r;
        z = r - (seg - 1) * side;
        rotY = Math.PI;
      } else if (seg < 3) {
        x = r - (seg - 2) * side;
        z = -r;
        rotY = -Math.PI / 2;
      } else {
        x = -r;
        z = -r + (seg - 3) * side;
        rotY = 0;
      }

      outPos.set(x, 0.01, z);
      u.group.rotation.y = rotY;
    };

    const tempPos = new THREE.Vector3();

    // Fast wireframe toggle (safe for per-frame split compare pass)
    const setWireframeFlag = (isWire: boolean) => {
      for (const entry of trackedMaterials) {
        entry.mat.wireframe = isWire;
        if (isWire) entry.mat.color.setHex(entry.litColor);
      }
      roadMat.wireframe = isWire;
      plazaMat.wireframe = isWire;
      windowMat.wireframe = isWire;
      bulbMat.wireframe = isWire;
      headlightMat.wireframe = isWire;
    };

    // Shading mode switcher (Lit / Maya Clay / Wireframe / Compare)
    const applyShading = (mode: ShadingMode) => {
      const isWire = mode === 'wireframe';
      const isClay = mode === 'clay';

      for (const entry of trackedMaterials) {
        entry.mat.wireframe = isWire;
        entry.mat.color.setHex(isClay ? 0xc8c6c2 : entry.litColor);
      }
      roadMat.wireframe = isWire;
      plazaMat.wireframe = isWire;
      windowMat.wireframe = isWire;
      bulbMat.wireframe = isWire;
      headlightMat.wireframe = isWire;
      if (isClay) {
        roadMat.map = null;
        plazaMat.map = null;
        roadMat.color.setHex(0xb4b2ad);
        plazaMat.color.setHex(0xc2c0bb);
      } else {
        roadMat.map = roadTex;
        plazaMat.map = plazaTex;
        roadMat.color.setHex(0xffffff);
        plazaMat.color.setHex(0xffffff);
      }
      roadMat.needsUpdate = true;
      plazaMat.needsUpdate = true;
    };
    applyShadingRef.current = applyShading;

    // Lighting switcher (Day / Sunset / Night)
    const applyTime = (t: TimeMode) => {
      if (t === 'day') {
        scene.background = new THREE.Color(0xe6e0d4);
        scene.fog = new THREE.Fog(0xe6e0d4, 28, 56);
        renderer.setClearColor(0xe6e0d4, 1);
        hemiLight.color.setHex(0xfff9ee);
        hemiLight.groundColor.setHex(0xc9beab);
        hemiLight.intensity = 1.05;
        sunLight.color.setHex(0xfff3dc);
        sunLight.intensity = 1.9;
        sunLight.position.set(11, 18, 10);
        fillLight.intensity = 0.65;
        windowMat.emissiveIntensity = 0;
        bulbMat.emissiveIntensity = 0;
        headlightMat.emissiveIntensity = 0.1;
        for (const l of lampLights) l.intensity = 0;
      } else if (t === 'sunset') {
        scene.background = new THREE.Color(0xdcc2b0);
        scene.fog = new THREE.Fog(0xdcc2b0, 26, 54);
        renderer.setClearColor(0xdcc2b0, 1);
        hemiLight.color.setHex(0xffd6b0);
        hemiLight.groundColor.setHex(0x5c4440);
        hemiLight.intensity = 0.9;
        sunLight.color.setHex(0xffa466);
        sunLight.intensity = 2.1;
        sunLight.position.set(-14, 7.5, 11);
        fillLight.intensity = 0.55;
        windowMat.emissiveIntensity = 0.55;
        bulbMat.emissiveIntensity = 1.2;
        headlightMat.emissiveIntensity = 0.9;
        for (const l of lampLights) l.intensity = 1.8;
      } else {
        scene.background = new THREE.Color(0x1f2229);
        scene.fog = new THREE.Fog(0x1f2229, 24, 52);
        renderer.setClearColor(0x1f2229, 1);
        hemiLight.color.setHex(0x4b5c80);
        hemiLight.groundColor.setHex(0x191a1d);
        hemiLight.intensity = 0.65;
        sunLight.color.setHex(0x88a2d4);
        sunLight.intensity = 0.65;
        sunLight.position.set(8, 15, -8);
        fillLight.intensity = 0.35;
        windowMat.emissiveIntensity = 1.25;
        bulbMat.emissiveIntensity = 2.4;
        headlightMat.emissiveIntensity = 1.8;
        for (const l of lampLights) l.intensity = 4.2;
      }
    };
    applyTimeRef.current = applyTime;

    // Camera reset & landmark focus animation
    let resetActive = false;
    resetCamRef.current = () => {
      _targetPos.set(...DEFAULT_CAM_POS);
      _targetLook.set(...DEFAULT_CAM_TARGET);
      resetActive = true;
    };
    focusCamRef.current = (pos, target) => {
      _targetPos.set(...pos);
      _targetLook.set(...target);
      resetActive = true;
    };
    const handleControlStart = () => {
      resetActive = false;
    };
    controls.addEventListener('start', handleControlStart);

    // Raycast click-to-hop on vehicles
    const raycaster = new THREE.Raycaster();
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = canvas.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableBodies, false);
      if (hits.length > 0) {
        const unit = bodyToVehicle.get(hits[0].object);
        if (unit) unit.hopTime = 0.5;
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableBodies, false);
      canvas.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    canvas.addEventListener('pointerup', onPointerUp, { passive: true });
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });

    const updateSize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
      if (!disposed) scheduleNext();
    };
    window.addEventListener('resize', updateSize, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    let isVisible = true;
    let lastTime = performance.now();

    const afterDraw = createAfterDraw(renderer.getContext(), (id) => {
      timerId = id;
    });

    const renderFrame = (dt: number) => {
      for (const u of vehicles) {
        if (!reduced && playingRef.current) {
          u.t = (u.t + u.speed * dt) % 1;
        }
        positionOnLoop(u, tempPos);
        let hopY = 0;
        const rMat = u.ring.material as THREE.MeshBasicMaterial;
        if (u.hopTime > 0) {
          u.hopTime = Math.max(0, u.hopTime - dt);
          const p = 1 - u.hopTime / 0.5;
          hopY = Math.sin(p * Math.PI) * 0.42;
          u.ring.visible = true;
          u.ring.scale.setScalar(1 + p * 2.2);
          rMat.opacity = (1 - p) * 0.7;
        } else {
          u.ring.visible = false;
        }
        u.group.position.set(tempPos.x, tempPos.y + hopY, tempPos.z);
      }

      if (resetActive) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 6, dt);
        if (camera.position.distanceTo(_targetPos) < 0.04) resetActive = false;
      }

      controls.update();

      const viewW = container.clientWidth || 640;
      const viewH = container.clientHeight || 420;

      if (shadingRef.current === 'compare') {
        const splitPx = Math.max(0, Math.min(viewW, Math.round(viewW * splitRef.current)));
        renderer.setScissorTest(true);

        // Left half: Wireframe blockout pass
        setWireframeFlag(true);
        renderer.setViewport(0, 0, viewW, viewH);
        renderer.setScissor(0, 0, splitPx, viewH);
        renderer.render(scene, camera);

        // Right half: Final lit render pass
        setWireframeFlag(false);
        renderer.setViewport(0, 0, viewW, viewH);
        renderer.setScissor(splitPx, 0, viewW - splitPx, viewH);
        renderer.render(scene, camera);

        renderer.setScissorTest(false);
      } else {
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, viewW, viewH);
        renderer.render(scene, camera);
      }

      // Project 3D landmark pins directly via DOM transforms (zero React re-renders)
      if (showPinsRef.current) {
        LANDMARKS.forEach((lm, idx) => {
          const el = pinElsRef.current[idx];
          if (!el) return;
          _projVec.set(lm.pinPos[0], lm.pinPos[1], lm.pinPos[2]).project(camera);
          const inFront = _projVec.z >= -1 && _projVec.z <= 1;
          const px = (_projVec.x * 0.5 + 0.5) * viewW;
          const py = (-_projVec.y * 0.5 + 0.5) * viewH;
          if (inFront && px >= 16 && px <= viewW - 16 && py >= 16 && py <= viewH - 16) {
            el.style.opacity = '1';
            el.style.pointerEvents = 'auto';
            el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
          } else {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          }
        });
      }
    };

    captureRef.current = () => {
      renderFrame(0);
      try {
        const url = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = url;
        link.download = `barlin-corner-${shadingRef.current}-${timeRef.current}.png`;
        link.click();
        onToast?.('Saved 3D viewport snapshot (PNG)');
      } catch {
        onToast?.('Could not capture snapshot in this browser');
      }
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

    if (!isSoftwareGl) renderer.compile(scene, camera);
    applyShading(shadingRef.current);
    applyTime(timeRef.current);
    renderFrame(0.016);
    scheduleNext();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      observer.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', updateSize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      roadTex.dispose();
      plazaTex.dispose();
      shadowTex.dispose();
      shadowMat.dispose();
      roadMat.dispose();
      plazaMat.dispose();
      windowMat.dispose();
      bulbMat.dispose();
      headlightMat.dispose();
      for (const entry of trackedMaterials) entry.mat.dispose();
      for (const g of geometriesToDispose) g.dispose();
      for (const u of vehicles) (u.ring.material as THREE.Material).dispose();
      renderer.dispose();

      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const handleReset = () => {
    setShading('lit');
    setTimeMode('day');
    setPlaying(true);
    setAutoOrbit(false);
    setActiveLandmark(null);
    setSplitRatio(0.5);
    resetCamRef.current?.();
  };

  const handleSelectLandmark = (lm: LandmarkSpec) => {
    setActiveLandmark((prev) => {
      if (prev?.id === lm.id) {
        resetCamRef.current?.();
        return null;
      }
      setAutoOrbit(false);
      focusCamRef.current?.(lm.camPos, lm.camTarget);
      return lm;
    });
  };

  const updateSplitFromClientX = (clientX: number) => {
    const el = mountRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = (clientX - rect.left) / Math.max(rect.width, 1);
    setSplitRatio(Math.max(0.06, Math.min(0.94, ratio)));
  };

  return (
    <section
      aria-label="Interactive 3D blockout diorama"
      className="w-full max-w-[1260px] mx-auto px-4 sm:px-7 lg:px-9 py-6 sm:py-8 lg:py-9 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
            Interactive 3D
          </p>
          <h2 className="text-[clamp(1.75rem,3vw,2.6rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--navy)]">
            Barlin Corner — 3D Blockout
          </h2>
          <p className="text-[14.5px] sm:text-[15px] text-[var(--muted)] leading-[1.6]">
            A low-poly viewport study inspired by <span className="italic">D.A.L.D.A.L</span> and <span className="italic">Trapiko</span>. Drag to orbit, click landmark pins for dev notes, or choose <span className="font-semibold text-[var(--navy)]">Compare</span> to drag Wireframe vs. Lit in real time.
          </p>
        </div>
        <p className="font-mono text-[11px] text-[var(--muted)] shrink-0">
          Unity / Maya viewport study
        </p>
      </div>

      <div className="bento-card overflow-hidden">
        <div
          className="relative h-[460px] sm:h-[520px] lg:h-[580px] w-full overflow-hidden bg-[#E6E0D4] select-none"
          onPointerMove={(e) => {
            if (isDraggingSplit && shading === 'compare') {
              updateSplitFromClientX(e.clientX);
            }
          }}
          onPointerUp={() => setIsDraggingSplit(false)}
          onPointerLeave={() => setIsDraggingSplit(false)}
        >
          <div ref={mountRef} className="w-full h-full" />

          {/* Interactive 3D Landmark Pins */}
          {!webglFailed && showPins && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {LANDMARKS.map((lm, idx) => {
                const isSelected = activeLandmark?.id === lm.id;
                return (
                  <button
                    key={lm.id}
                    ref={(el) => {
                      pinElsRef.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => handleSelectLandmark(lm)}
                    style={{ opacity: 0, left: 0, top: 0 }}
                    className={`absolute inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-[0_8px_20px_-6px_rgba(0,0,0,0.45)] border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[var(--accent)] text-white border-white/70 z-20'
                        : 'bg-[#141418]/82 text-white border-white/25 hover:bg-[var(--accent)] backdrop-blur-xs z-10'
                    }`}
                  >
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span>{lm.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Active Landmark Dev-Note Card */}
          {!webglFailed && activeLandmark && (
            <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[330px] z-20 p-4 rounded-[16px] bg-[var(--paper)]/95 backdrop-blur-md border border-[var(--line-strong)] shadow-[0_20px_42px_-16px_rgba(0,0,0,0.45)] space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-ink)]">
                    {activeLandmark.tag}
                  </p>
                  <h3 className="text-sm font-bold text-[var(--navy)]">{activeLandmark.label}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveLandmark(null);
                    resetCamRef.current?.();
                  }}
                  aria-label="Close landmark note"
                  className="w-7 h-7 rounded-full grid place-items-center bg-[var(--cream)] text-[var(--muted)] hover:text-[var(--navy)] cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[var(--muted)]">{activeLandmark.note}</p>
            </div>
          )}

          {/* Live Wireframe vs. Lit Split Slider Overlay */}
          {!webglFailed && shading === 'compare' && (
            <>
              <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-black/65 text-white text-[10.5px] font-mono uppercase tracking-wider pointer-events-none">
                Wireframe
              </span>
              <span className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-black/65 text-white text-[10.5px] font-mono uppercase tracking-wider pointer-events-none">
                Final Lit
              </span>
              <div
                style={{ left: `${splitRatio * 100}%` }}
                className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.6)] z-20 pointer-events-none -translate-x-1/2"
              />
              <button
                type="button"
                aria-label="Drag to compare wireframe and final lit render"
                style={{ left: `${splitRatio * 100}%` }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setIsDraggingSplit(true);
                  updateSplitFromClientX(e.clientX);
                }}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white text-[#0B1E3F] shadow-[0_8px_24px_rgba(0,0,0,0.4)] border-2 border-[var(--accent)] grid place-items-center cursor-ew-resize"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </>
          )}

          {webglFailed && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[var(--paper)]">
              <p className="text-lg font-bold text-[var(--navy)]">WebGL Unavailable</p>
              <p className="text-sm text-[var(--muted)] mt-1 max-w-sm">
                This browser has WebGL turned off. The rest of the portfolio works normally.
              </p>
            </div>
          )}
        </div>

        {/* Viewport toolbar below canvas */}
        {!webglFailed && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[var(--paper)] border-t border-[var(--line)]">
            <div className="flex flex-wrap items-center gap-3.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)] mr-0.5">
                  Shade
                </span>
                {(['lit', 'clay', 'wireframe', 'compare'] as ShadingMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setShading(mode)}
                    aria-pressed={shading === mode}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium capitalize border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                      shading === mode
                        ? 'bg-[var(--navy)] text-[var(--cream)] border-[var(--navy)]'
                        : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--navy)]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)] mr-0.5">
                  Time
                </span>
                {(['day', 'sunset', 'night'] as TimeMode[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTimeMode(t)}
                    aria-pressed={timeMode === t}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium capitalize border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                      timeMode === t
                        ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                        : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--navy)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setShowPins((p) => {
                    if (p) setActiveLandmark(null);
                    return !p;
                  });
                }}
                aria-pressed={showPins}
                title="Toggle landmark dev pins"
                className={`min-h-[34px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  showPins
                    ? 'bg-[var(--accent)]/12 text-[var(--accent-ink)] border-[var(--accent)]/40'
                    : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--navy)]'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Pins</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoOrbit((o) => !o)}
                aria-pressed={autoOrbit}
                title="Toggle auto-orbit camera"
                className={`min-h-[34px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  autoOrbit
                    ? 'bg-[var(--accent)]/12 text-[var(--accent-ink)] border-[var(--accent)]/40'
                    : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--navy)]'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${autoOrbit ? 'animate-spin' : ''}`} />
                <span>Orbit</span>
              </button>

              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause traffic' : 'Resume traffic'}
                className="min-h-[34px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-medium bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{playing ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={() => captureRef.current?.()}
                aria-label="Save screenshot as PNG"
                title="Save PNG snapshot"
                className="min-h-[34px] w-[34px] rounded-full inline-flex items-center justify-center bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset diorama camera and lighting"
                title="Reset view"
                className="min-h-[34px] w-[34px] rounded-full inline-flex items-center justify-center bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
