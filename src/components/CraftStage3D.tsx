import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  CloudRain,
  Footprints,
  Layers,
  MapPin,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  TrafficCone,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { createAfterDraw, detectSoftwareWebGL, prefersReducedMotion } from '../lib/webgl';
import { BarlinAudioEngine, type WeatherPreset } from '../lib/barlinAudio';
import { GetIcedDiorama3D } from './GetIcedDiorama3D';
import { SignPalDiorama3D } from './SignPalDiorama3D';

type SceneMode = 'barlin' | 'get-iced' | 'signpal';
type ShadingMode = 'lit' | 'clay' | 'wireframe' | 'compare';
type TimeMode = 'day' | 'sunset' | 'night';
type LayerKey = 'terrain' | 'buildings' | 'vehicles' | 'poles' | 'props';

interface LayerVisibility {
  terrain: boolean;
  buildings: boolean;
  vehicles: boolean;
  poles: boolean;
  props: boolean;
}

const DEFAULT_LAYERS: LayerVisibility = {
  terrain: true,
  buildings: true,
  vehicles: true,
  poles: true,
  props: true,
};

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
    id: 'porta-mariae',
    label: 'Porta Mariae',
    tag: 'Marian Gate · 2010',
    note: 'Triumphal three-portal arch welcoming pilgrims to Naga Metropolitan Cathedral. Punched with real ExtrudeGeometry arches and crowned by the 10-ft brass statue of Our Lady of Peñafrancia flanked by angels.',
    pinPos: [0, 4.9, -6.7],
    camPos: [5.8, 3.8, 0.2],
    camTarget: [0, 2.2, -6.7],
  },
  {
    id: 'cathedral',
    label: 'Naga Cathedral',
    tag: 'Church Complex',
    note: 'St. John the Evangelist Metropolitan Cathedral framed directly behind the central Porta Mariae arch—Earthquake Baroque stone massing with twin belfries and weathered plaster walls.',
    pinPos: [0, 5.2, -10.3],
    camPos: [-6.6, 5.8, -1.8],
    camTarget: [0, 2.4, -10.1],
  },
  {
    id: 'barlin-st',
    label: 'Barlin Street',
    tag: 'Heritage Corridor',
    note: 'Connecting the church complex to the plaza: wide two-lane asphalt roadway bordered by terracotta-curbed shophouses, paired utility poles with longitudinal wires, and the seminary iron perimeter fence.',
    pinPos: [5.2, 3.1, -1.2],
    camPos: [-6.8, 4.2, -3.5],
    camTarget: [2.6, 1.4, -1.2],
  },
  {
    id: 'plaza-barlin',
    label: 'Plaza Barlin Statue',
    tag: 'Msgr. Jorge Barlin',
    note: 'Triangular traffic island at the Barlin–Arana fork honoring the first Filipino bishop. Features radial flared buttresses, historical marker, vintage iron lamps, planters, and the bronze statue facing the cathedral.',
    pinPos: [0, 3.45, 5.55],
    camPos: [-7.2, 4.2, -0.4],
    camTarget: [0, 1.35, 5.55],
  },
  {
    id: 'traffic-loop',
    label: 'Jeepney & Fork',
    tag: 'Trapiko Study',
    note: 'Four evenly spaced vehicles—including a Filipino jeepney—cruise smoothly around Barlin Street and the Plaza Barlin fork. Click any vehicle to make it hop and honk, or turn on Trapiko mode to control the signal.',
    pinPos: [2.6, 1.35, 1.8],
    camPos: [11.5, 6.2, 1.5],
    camTarget: [0, 0.7, 2.8],
  },
];

const HUNT_PROP_SPECS: { id: string; name: string; pos: [number, number, number] }[] = [
  { id: 'chair', name: 'Vintage Chair', pos: [5.52, 0.14, 0.55] },
  { id: 'table', name: 'Folding Table', pos: [-5.75, 0.14, -1.15] },
  { id: 'trash', name: 'Trash Bag', pos: [-5.35, 0.14, 6.1] },
  { id: 'sign', name: 'One-Way Signage', pos: [-4.45, 0.14, -7.05] },
  { id: 'stool', name: 'Wooden Stool', pos: [0.85, 0.17, 6.32] },
];

const DEFAULT_CAM_POS: [number, number, number] = [21.5, 13.8, 10.6];
const DEFAULT_CAM_TARGET: [number, number, number] = [0, 1.2, 0.8];

// Zero-GC scratch helpers
const _pointerNdc = new THREE.Vector2();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _tempPos = new THREE.Vector3();
const _walkForward = new THREE.Vector3();
const _walkRight = new THREE.Vector3();

interface CraftStage3DProps {
  onToast?: (msg: string) => void;
}

function maxAnisotropyOrOne(val: number): number {
  return Math.max(1, val || 1);
}

function createCorridorRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5B5C60';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 12000; i += 1) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const v = 74 + Math.floor(Math.random() * 32);
      ctx.fillStyle = `rgba(${v},${v},${v + 3},0.28)`;
      ctx.fillRect(x, y, 2, 2);
    }

    ctx.strokeStyle = 'rgba(244, 240, 232, 0.58)';
    ctx.lineWidth = 5;
    ctx.setLineDash([28, 22]);
    ctx.beginPath();
    ctx.moveTo(w / 2, 295);
    ctx.lineTo(w / 2, 575);
    ctx.stroke();

    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 4, 580);
    ctx.quadraticCurveTo(155, 650, 135, 835);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w / 2 + 4, 580);
    ctx.quadraticCurveTo(357, 650, 377, 835);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(244, 240, 232, 0.72)';
    for (let i = -5; i <= 5; i += 1) {
      ctx.fillRect(w / 2 + i * 24 - 7, 290, 14, 30);
    }
    for (let i = -5; i <= 5; i += 1) {
      ctx.fillRect(w / 2 + i * 24 - 6, 540, 12, 26);
    }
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
    ctx.fillStyle = '#534340';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#CFCBC4';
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
  tex.repeat.set(0.55, 0.55);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createShopSignTexture(text: string, bg: string, fg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, 244, 84);
    ctx.fillStyle = fg;
    ctx.font = 'italic bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 49);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(18, 18, 22, 0.30)');
    grad.addColorStop(0.6, 'rgba(18, 18, 22, 0.14)');
    grad.addColorStop(1, 'rgba(18, 18, 22, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function forwardDist(fromT: number, toT: number): number {
  let d = (toT - fromT) % 1;
  if (d < 0) d += 1;
  return d;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

interface VehicleUnit {
  group: THREE.Group;
  t: number;
  baseSpeed: number;
  currentSpeed: number;
  hopTime: number;
  ring: THREE.Mesh;
}

interface BirdUnit {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  angle: number;
  radius: number;
  speed: number;
  baseY: number;
  phase: number;
}

interface CloudUnit {
  group: THREE.Group;
  speed: number;
  baseZ: number;
}

interface HuntPropUnit {
  id: string;
  name: string;
  group: THREE.Group;
  ring: THREE.Mesh;
  found: boolean;
  popTime: number;
  hitMeshes: THREE.Object3D[];
}

export function CraftStage3D({ onToast }: CraftStage3DProps) {
  const [sceneMode, setSceneMode] = useState<SceneMode>('barlin');

  return (
    <section
      aria-label="Interactive 3D dioramas showcase"
      className="w-full max-w-[1260px] mx-auto px-4 sm:px-7 lg:px-9 py-6 sm:py-8 lg:py-9 space-y-6"
    >
      {/* Diorama Scene Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Choose a 3D diorama"
          className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-full bg-[var(--paper)] border border-[var(--line)] self-start"
        >
          {(
            [
              { id: 'barlin', label: 'Barlin Street' },
              { id: 'get-iced', label: 'Get Iced' },
              { id: 'signpal', label: 'My SignPal' },
            ] as { id: SceneMode; label: string }[]
          ).map((item) => {
            const active = sceneMode === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSceneMode(item.id)}
                className={`min-h-[34px] px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--navy)] text-[var(--cream)]'
                    : 'text-[var(--muted)] hover:text-[var(--navy)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <p className="font-mono text-[11px] text-[var(--muted)] shrink-0">
          {sceneMode === 'barlin'
            ? 'D.A.L.D.A.L & Trapiko · Interactive Playground'
            : sceneMode === 'get-iced'
            ? 'Countertop Platformer · Mini Diorama'
            : 'Filipino Sign Language Lab · Mini Diorama'}
        </p>
      </div>

      {sceneMode === 'barlin' && <BarlinStreetStage onToast={onToast} />}
      {sceneMode === 'get-iced' && <GetIcedDiorama3D onToast={onToast} />}
      {sceneMode === 'signpal' && <SignPalDiorama3D onToast={onToast} />}
    </section>
  );
}

function BarlinStreetStage({ onToast }: CraftStage3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const pinElsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const audioRef = useRef<BarlinAudioEngine | null>(null);

  const [shading, setShading] = useState<ShadingMode>('lit');
  const [timeMode, setTimeMode] = useState<TimeMode>('sunset');
  const [weather, setWeather] = useState<WeatherPreset>('clear');
  const [playing, setPlaying] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [showPins, setShowPins] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [activeLandmark, setActiveLandmark] = useState<LandmarkSpec | null>(null);
  const [splitRatio, setSplitRatio] = useState(0.5);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // Interactive modes
  const [walkMode, setWalkMode] = useState(false);
  const [propHuntActive, setPropHuntActive] = useState(false);
  const [foundCount, setFoundCount] = useState(0);
  const [huntElapsed, setHuntElapsed] = useState(0);
  const [trapikoActive, setTrapikoActive] = useState(false);
  const [trapikoStop, setTrapikoStop] = useState(false);
  const [clearedCount, setClearedCount] = useState(0);
  const [showLayersPanel, setShowLayersPanel] = useState(false);
  const [layers, setLayers] = useState<LayerVisibility>(DEFAULT_LAYERS);
  const [explode, setExplode] = useState(0);

  // Live refs read inside rAF
  const shadingRef = useRef<ShadingMode>('lit');
  const timeRef = useRef<TimeMode>('sunset');
  const weatherRef = useRef<WeatherPreset>('clear');
  const playingRef = useRef(true);
  const autoOrbitRef = useRef(false);
  const showPinsRef = useRef(true);
  const splitRef = useRef(0.5);
  const walkModeRef = useRef(false);
  const propHuntRef = useRef(false);
  const trapikoActiveRef = useRef(false);
  const trapikoStopRef = useRef(false);
  const layersRef = useRef<LayerVisibility>(DEFAULT_LAYERS);
  const explodeRef = useRef(0);

  // Imperative scene hooks
  const applyShadingRef = useRef<((m: ShadingMode) => void) | null>(null);
  const applyEnvRef = useRef<((t: TimeMode, w: WeatherPreset) => void) | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);
  const focusCamRef = useRef<
    ((pos: [number, number, number], target: [number, number, number]) => void) | null
  >(null);
  const setAutoRotateRef = useRef<((enabled: boolean) => void) | null>(null);
  const setWalkModeImplRef = useRef<((enabled: boolean) => void) | null>(null);
  const setPropHuntImplRef = useRef<((active: boolean) => void) | null>(null);
  const resetPropHuntImplRef = useRef<(() => void) | null>(null);
  const setTrapikoImplRef = useRef<((active: boolean, stop: boolean) => void) | null>(null);
  const captureRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    audioRef.current = new BarlinAudioEngine();
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    shadingRef.current = shading;
    applyShadingRef.current?.(shading);
  }, [shading]);

  useEffect(() => {
    timeRef.current = timeMode;
    applyEnvRef.current?.(timeMode, weatherRef.current);
    audioRef.current?.setTimeMode(timeMode);
  }, [timeMode]);

  useEffect(() => {
    weatherRef.current = weather;
    applyEnvRef.current?.(timeRef.current, weather);
    audioRef.current?.setWeather(weather);
  }, [weather]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
    setAutoRotateRef.current?.(autoOrbit && !walkModeRef.current);
  }, [autoOrbit]);

  useEffect(() => {
    showPinsRef.current = showPins;
    if (!showPins || walkMode) {
      for (const el of pinElsRef.current) {
        if (el) el.style.opacity = '0';
      }
    }
  }, [showPins, walkMode]);

  useEffect(() => {
    splitRef.current = splitRatio;
  }, [splitRatio]);

  useEffect(() => {
    layersRef.current = layers;
  }, [layers]);

  useEffect(() => {
    explodeRef.current = explode;
  }, [explode]);

  useEffect(() => {
    walkModeRef.current = walkMode;
    setWalkModeImplRef.current?.(walkMode);
    if (walkMode) {
      setAutoOrbit(false);
      setActiveLandmark(null);
      for (const el of pinElsRef.current) {
        if (el) el.style.opacity = '0';
      }
    }
  }, [walkMode]);

  useEffect(() => {
    propHuntRef.current = propHuntActive;
    setPropHuntImplRef.current?.(propHuntActive);
  }, [propHuntActive]);

  useEffect(() => {
    trapikoActiveRef.current = trapikoActive;
    trapikoStopRef.current = trapikoStop;
    setTrapikoImplRef.current?.(trapikoActive, trapikoStop);
  }, [trapikoActive, trapikoStop]);

  // Prop-Hunt elapsed timer outside rAF
  useEffect(() => {
    if (!propHuntActive || foundCount >= HUNT_PROP_SPECS.length) return;
    const id = window.setInterval(() => {
      setHuntElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [propHuntActive, foundCount]);

  // Keyboard shortcuts: Esc exits Walk Mode; Space toggles Trapiko signal when active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'Escape' && walkModeRef.current) {
        setWalkMode(false);
        audioRef.current?.playClick(460);
      } else if (e.code === 'Space' && trapikoActiveRef.current) {
        e.preventDefault();
        setTrapikoStop((prev) => {
          const next = !prev;
          audioRef.current?.playSignalToggle(next);
          return next;
        });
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
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0xdcc2b0, 1);

    const canvas = renderer.domElement;
    canvas.className = 'w-full h-full block cursor-grab active:cursor-grabbing';
    canvas.setAttribute(
      'aria-label',
      'Interactive 3D corridor blockout of Barlin Street, Naga City from Porta Mariae and Naga Cathedral to Plaza Barlin statue'
    );
    container.appendChild(canvas);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe4bfa6);
    scene.fog = new THREE.Fog(0xe4bfa6, 38, 78);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 140);
    camera.position.set(...DEFAULT_CAM_POS);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.panSpeed = 0.6;
    controls.minDistance = 6.5;
    controls.maxDistance = 42;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minPolarAngle = Math.PI * 0.1;
    controls.autoRotate = autoOrbitRef.current && !isSoftwareGl && !reduced;
    controls.autoRotateSpeed = 0.7;
    controls.target.set(...DEFAULT_CAM_TARGET);
    controls.update();

    setAutoRotateRef.current = (enabled: boolean) => {
      controls.autoRotate = enabled && !isSoftwareGl && !reduced;
    };

    // Lighting rig modulated by Day / Sunset / Night & Weather
    const hemiLight = new THREE.HemisphereLight(0xffd6b0, 0x5c4440, 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffa466, 2.2);
    sunLight.position.set(-16, 12, -14);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -18;
    sunLight.shadow.camera.right = 18;
    sunLight.shadow.camera.top = 18;
    sunLight.shadow.camera.bottom = -18;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 56;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xaec6ea, 0.6);
    fillLight.position.set(14, 9, 12);
    scene.add(fillLight);

    // Track materials for Lit / Clay / Wireframe switching
    const trackedMaterials: { mat: THREE.MeshStandardMaterial; litColor: number }[] = [];
    const registerMat = (hex: number, roughness = 0.84, metalness = 0.04) => {
      const mat = new THREE.MeshStandardMaterial({ color: hex, roughness, metalness });
      trackedMaterials.push({ mat, litColor: hex });
      return mat;
    };

    const windowMat = new THREE.MeshStandardMaterial({
      color: 0x3b4858,
      roughness: 0.24,
      metalness: 0.36,
      emissive: 0xffb85c,
      emissiveIntensity: 0,
    });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xf4eee0,
      emissive: 0xffc166,
      emissiveIntensity: 0,
      roughness: 0.25,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfff8df,
      emissive: 0xffe49e,
      emissiveIntensity: 0.15,
      roughness: 0.2,
    });

    const roadTex = createCorridorRoadTexture(maxAniso);
    const plazaTex = createPlazaTileTexture(maxAnisotropyOrOne(maxAniso));
    const shadowTex = createContactShadowTexture();
    const shopSignTex = createShopSignTexture('BARLIN', '#CF2E26', '#FFF6EA');

    const slabMat = registerMat(0xcac3b7, 0.92, 0);
    const sidewalkMat = registerMat(0xd4cec4, 0.9, 0);
    const curbRedMat = registerMat(0xa5554e, 0.88, 0);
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
    const signBoardMat = new THREE.MeshStandardMaterial({
      map: shopSignTex,
      roughness: 0.6,
      metalness: 0.06,
    });

    const portaStone = registerMat(0xbab1a2, 0.86, 0.02);
    const portaTrim = registerMat(0x9e9586, 0.88, 0.02);
    const cathedralPlaster = registerMat(0xe5ded2, 0.86, 0.02);
    const cathedralRoof = registerMat(0x8a5144, 0.88, 0.02);
    const brassGold = registerMat(0xd2a84b, 0.26, 0.82);
    const bronzeDark = registerMat(0x6e4e35, 0.36, 0.64);
    const whiteMonument = registerMat(0xebe7df, 0.82, 0.02);
    const rearBluePillar = registerMat(0x3a4976, 0.82, 0.04);
    const rearGreyWall = registerMat(0xd3d5da, 0.85, 0.02);
    const fenceBlueMat = registerMat(0x4a63a8, 0.6, 0.28);
    const plasterCream = registerMat(0xebe2d3, 0.86);
    const plasterOchre = registerMat(0xd5b884, 0.85);
    const terracotta = registerMat(0xc46d53, 0.84);
    const sageWall = registerMat(0x6d7f74, 0.84);
    const roofSlate = registerMat(0x5d5b58, 0.88);
    const ironDark = registerMat(0x28292e, 0.42, 0.68);
    const awningRed = registerMat(0xc6382b, 0.82);
    const awningCream = registerMat(0xf2ebe0, 0.86);
    const planterBlue = registerMat(0x4b5ca5, 0.72);
    const planterPink = registerMat(0xc75e8a, 0.74);
    const woodWarm = registerMat(0x9b7044, 0.82);
    const woodDark = registerMat(0x563d24, 0.86);
    const trunkMat = registerMat(0x694d36, 0.94);
    const leafDark = registerMat(0x486b42, 0.86);
    const leafMid = registerMat(0x668e50, 0.84);
    const flowerGold = registerMat(0xe5b94c, 0.78);
    const poleMat = registerMat(0xa8a59e, 0.9);
    const wireMat = new THREE.MeshStandardMaterial({
      color: 0x202226,
      roughness: 0.7,
      metalness: 0.3,
    });
    const puddleMat = new THREE.MeshStandardMaterial({
      color: 0x2d3a4b,
      roughness: 0.08,
      metalness: 0.85,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0,
      transparent: true,
      opacity: 0.78,
    });
    const birdMat = new THREE.MeshStandardMaterial({
      color: 0xfbf8f1,
      roughness: 0.8,
      metalness: 0,
    });

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [
      puddleMat,
      cloudMat,
      birdMat,
      windowMat,
      bulbMat,
      headlightMat,
      wireMat,
      roadMat,
      plazaMat,
      signBoardMat,
    ];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometriesToDispose.push(g);
      return g;
    };

    // Soft ground shadow beneath corridor slab
    const shadowGeo = trackGeo(new THREE.PlaneGeometry(23.0, 34.0));
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    materialsToDispose.push(shadowMat);
    const groundShadow = new THREE.Mesh(shadowGeo, shadowMat);
    groundShadow.position.set(0, -0.62, 0.5);
    scene.add(groundShadow);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 5 toggleable / explodable architectural layers
    const terrainLayer = new THREE.Group();
    const buildingsLayer = new THREE.Group();
    const vehiclesLayer = new THREE.Group();
    const polesLayer = new THREE.Group();
    const propsLayer = new THREE.Group();
    worldGroup.add(terrainLayer, buildingsLayer, vehiclesLayer, polesLayer, propsLayer);

    // =========================================================================
    // TERRAIN LAYER
    // =========================================================================
    const slabMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.6, 0.56, 26.8)), slabMat);
    slabMesh.position.set(0, -0.28, 0.6);
    slabMesh.receiveShadow = true;
    slabMesh.castShadow = true;
    terrainLayer.add(slabMesh);

    const roadMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(16.0, 26.2)), roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, 0.015, 0.6);
    roadMesh.receiveShadow = true;
    terrainLayer.add(roadMesh);

    // Glossy rain puddles tucked along road edges (visible only in Rain)
    const puddlesGroup = new THREE.Group();
    puddlesGroup.visible = false;
    const puddleSpots: [number, number, number, number][] = [
      [-3.8, -3.1, 1.0, 0.62],
      [3.9, 0.1, 0.88, 0.55],
      [3.7, 6.2, 1.15, 0.72],
      [-3.9, 4.4, 0.96, 0.6],
      [-1.5, 9.1, 1.1, 0.52],
      [1.8, -4.6, 0.92, 0.5],
    ];
    for (const [px, pz, rx, rz] of puddleSpots) {
      const pGeo = trackGeo(new THREE.CircleGeometry(1, 20));
      pGeo.rotateX(-Math.PI / 2);
      const puddle = new THREE.Mesh(pGeo, puddleMat);
      puddle.scale.set(rx, 1, rz);
      puddle.position.set(px, 0.022, pz);
      puddlesGroup.add(puddle);
    }
    terrainLayer.add(puddlesGroup);

    const forecourt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.0, 0.14, 5.4)), sidewalkMat);
    forecourt.position.set(0, 0.07, -9.0);
    forecourt.receiveShadow = true;
    terrainLayer.add(forecourt);

    const addSidewalkStrip = (xCenter: number, w: number, curbX: number) => {
      const sw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.14, 20.0)), sidewalkMat);
      sw.position.set(xCenter, 0.07, 3.7);
      sw.receiveShadow = true;
      sw.castShadow = true;
      terrainLayer.add(sw);

      const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.155, 20.0)), curbRedMat);
      curb.position.set(curbX, 0.078, 3.7);
      curb.receiveShadow = true;
      terrainLayer.add(curb);
    };
    addSidewalkStrip(6.48, 3.04, 4.85);
    addSidewalkStrip(-6.48, 3.04, -4.85);

    // Plaza Barlin triangular traffic island
    const islandShape = new THREE.Shape();
    islandShape.moveTo(0, -2.0);
    islandShape.quadraticCurveTo(0.75, -1.85, 0.98, -1.05);
    islandShape.lineTo(1.92, 1.95);
    islandShape.quadraticCurveTo(1.98, 2.3, 1.55, 2.3);
    islandShape.lineTo(-1.55, 2.3);
    islandShape.quadraticCurveTo(-1.98, 2.3, -1.92, 1.95);
    islandShape.lineTo(-0.98, -1.05);
    islandShape.quadraticCurveTo(-0.75, -1.85, 0, -2.0);

    const islandGeo = trackGeo(
      new THREE.ExtrudeGeometry(islandShape, {
        depth: 0.15,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 1,
      })
    );
    islandGeo.rotateX(Math.PI / 2);
    const islandMesh = new THREE.Mesh(islandGeo, [plazaMat, curbRedMat]);
    islandMesh.position.set(0, 0.155, 4.95);
    islandMesh.receiveShadow = true;
    islandMesh.castShadow = true;
    terrainLayer.add(islandMesh);

    // =========================================================================
    // BUILDINGS LAYER
    // =========================================================================
    const cathGroup = new THREE.Group();
    cathGroup.position.set(0, 0.14, -10.3);

    const nave = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 3.25, 1.5)), cathedralPlaster);
    nave.position.y = 1.625;
    nave.castShadow = true;
    nave.receiveShadow = true;
    cathGroup.add(nave);

    const pedShape = new THREE.Shape();
    pedShape.moveTo(-2.25, 0);
    pedShape.lineTo(2.25, 0);
    pedShape.lineTo(0, 1.05);
    pedShape.closePath();
    const pedGeo = trackGeo(
      new THREE.ExtrudeGeometry(pedShape, {
        depth: 1.55,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 1,
      })
    );
    pedGeo.translate(0, 0, -0.775);
    const ped = new THREE.Mesh(pedGeo, cathedralPlaster);
    ped.position.y = 3.25;
    ped.castShadow = true;
    cathGroup.add(ped);

    const pedCrossV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.56, 0.08)), brassGold);
    pedCrossV.position.set(0, 4.58, 0.7);
    cathGroup.add(pedCrossV);
    const pedCrossH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.08, 0.08)), brassGold);
    pedCrossH.position.set(0, 4.66, 0.7);
    cathGroup.add(pedCrossH);

    const mainDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 1.55, 0.12)), woodDark);
    mainDoor.position.set(0, 0.78, 0.74);
    cathGroup.add(mainDoor);
    const roseWin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 16)), windowMat);
    roseWin.rotation.x = Math.PI / 2;
    roseWin.position.set(0, 2.45, 0.75);
    cathGroup.add(roseWin);

    for (const side of [-1, 1]) {
      const tx = side * 2.95;
      const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.65, 3.65, 1.65)), cathedralPlaster);
      base.position.set(tx, 1.825, 0);
      base.castShadow = true;
      base.receiveShadow = true;
      cathGroup.add(base);

      const belt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.82, 0.16, 1.82)), portaTrim);
      belt.position.set(tx, 2.35, 0);
      cathGroup.add(belt);
      const topCornice = belt.clone();
      topCornice.position.y = 3.68;
      cathGroup.add(topCornice);

      const belfryArch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.78, 1.7)), ironDark);
      belfryArch.position.set(tx, 3.02, 0);
      cathGroup.add(belfryArch);

      const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.22, 1.12, 4)), cathedralRoof);
      spire.rotation.y = Math.PI / 4;
      spire.position.set(tx, 4.3, 0);
      spire.castShadow = true;
      cathGroup.add(spire);
    }
    buildingsLayer.add(cathGroup);

    // Porta Mariae (3 real punched arches + wingless brass angels)
    const portaGroup = new THREE.Group();
    portaGroup.position.set(0, 0.14, -6.7);

    const archWall = new THREE.Shape();
    archWall.moveTo(-3.2, 0);
    archWall.lineTo(3.2, 0);
    archWall.lineTo(3.2, 3.35);
    archWall.lineTo(-3.2, 3.35);
    archWall.closePath();

    const addArchHole = (cx: number, halfW: number, springY: number) => {
      const hole = new THREE.Path();
      hole.moveTo(cx - halfW, 0);
      hole.lineTo(cx - halfW, springY);
      hole.absarc(cx, springY, halfW, Math.PI, 0, true);
      hole.lineTo(cx + halfW, 0);
      hole.closePath();
      archWall.holes.push(hole);
    };
    addArchHole(0, 0.92, 1.52);
    addArchHole(-2.05, 0.48, 1.16);
    addArchHole(2.05, 0.48, 1.16);

    const portaGeo = trackGeo(
      new THREE.ExtrudeGeometry(archWall, {
        depth: 1.08,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 2,
      })
    );
    portaGeo.translate(0, 0, -0.54);
    const portaMesh = new THREE.Mesh(portaGeo, portaStone);
    portaMesh.castShadow = true;
    portaMesh.receiveShadow = true;
    portaGroup.add(portaMesh);

    for (const px of [-2.88, -1.24, 1.24, 2.88]) {
      const pil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 2.85, 1.24)), portaTrim);
      pil.position.set(px, 1.425, 0);
      pil.castShadow = true;
      portaGroup.add(pil);
    }

    const entab1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.72, 0.24, 1.32)), portaTrim);
    entab1.position.y = 3.05;
    entab1.castShadow = true;
    portaGroup.add(entab1);

    const attic = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2, 0.48, 1.08)), portaStone);
    attic.position.y = 3.4;
    attic.castShadow = true;
    portaGroup.add(attic);

    const topCornice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.85, 0.18, 1.38)), portaTrim);
    topCornice.position.y = 3.68;
    topCornice.castShadow = true;
    portaGroup.add(topCornice);

    for (const rx of [-2.05, 0, 2.05]) {
      const relief = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(rx === 0 ? 1.85 : 0.95, 0.22, 1.16)),
        cathedralPlaster
      );
      relief.position.set(rx, 3.38, 0);
      portaGroup.add(relief);
    }

    const maryPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.32, 0.85)), portaTrim);
    maryPlinth.position.y = 3.93;
    maryPlinth.castShadow = true;
    portaGroup.add(maryPlinth);

    const maryRobe = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.95, 8)), brassGold);
    maryRobe.position.y = 4.54;
    maryRobe.castShadow = true;
    portaGroup.add(maryRobe);

    const maryHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8)), brassGold);
    maryHead.position.y = 5.06;
    portaGroup.add(maryHead);

    const maryHalo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.24, 0.024, 6, 18)), brassGold);
    maryHalo.position.set(0, 5.08, -0.02);
    portaGroup.add(maryHalo);

    // Flanking brass angel figures (clean silhouettes — no boxy back squares)
    for (const side of [-1, 1]) {
      const ax = side * 1.48;
      const aPed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.2, 0.42)), portaTrim);
      aPed.position.set(ax, 3.86, 0);
      portaGroup.add(aPed);

      const aBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.14, 0.56, 7)), brassGold);
      aBody.position.set(ax, 4.24, 0);
      aBody.castShadow = true;
      portaGroup.add(aBody);

      const aHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 6)), brassGold);
      aHead.position.set(ax, 4.58, 0);
      portaGroup.add(aHead);
    }

    const portaLight = new THREE.PointLight(0xffd27a, 0, 8.5, 1.5);
    portaLight.position.set(0, 4.9, 1.25);
    portaGroup.add(portaLight);

    buildingsLayer.add(portaGroup);

    const addShophouse = (
      x: number,
      z: number,
      w: number,
      h: number,
      d: number,
      bodyMat: THREE.MeshStandardMaterial,
      accentMat: THREE.MeshStandardMaterial,
      faceDir: 1 | -1,
      hasAwning = false,
      hasSign = false
    ) => {
      const g = new THREE.Group();
      g.position.set(x, 0.14, z);

      const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), bodyMat);
      body.position.y = h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      const cornice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.12, 0.14, d + 0.12)), accentMat);
      cornice.position.y = h + 0.06;
      cornice.castShadow = true;
      g.add(cornice);

      const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w - 0.16, 0.08, d - 0.16)), roofSlate);
      roof.position.y = h + 0.14;
      g.add(roof);

      const winGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.42, 0.36));
      const rows = Math.max(1, Math.floor((h - 0.65) / 0.85));
      const cols = Math.max(2, Math.floor((d - 0.4) / 0.72));
      for (let r = 0; r < rows; r += 1) {
        const wy = 0.78 + r * 0.82;
        for (let c = 0; c < cols; c += 1) {
          const wz = ((c + 0.5) / cols - 0.5) * (d - 0.36);
          const win = new THREE.Mesh(winGeo, windowMat);
          win.position.set(faceDir * (w / 2 + 0.015), wy, wz);
          g.add(win);
        }
      }

      if (hasAwning) {
        const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.08, d * 0.92)), awningRed);
        awning.position.set(faceDir * (w / 2 + 0.25), 0.96, 0);
        awning.rotation.z = faceDir * -0.26;
        awning.castShadow = true;
        g.add(awning);

        const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.59, 0.085, d * 0.26)), awningCream);
        stripe.position.set(faceDir * (w / 2 + 0.25), 0.965, 0);
        stripe.rotation.z = faceDir * -0.26;
        g.add(stripe);
      }

      if (hasSign) {
        const board = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.44, 1.18)), signBoardMat);
        board.position.set(faceDir * (w / 2 + 0.16), 1.48, 0.1);
        board.castShadow = true;
        g.add(board);
      }

      buildingsLayer.add(g);
    };

    addShophouse(6.75, -4.1, 2.0, 2.15, 2.6, sageWall, ironDark, -1, true, false);
    addShophouse(6.8, -1.1, 2.1, 2.65, 2.8, plasterCream, terracotta, -1, true, true);
    addShophouse(6.8, 2.1, 2.0, 2.05, 2.6, plasterOchre, ironDark, -1, true, false);

    // West perimeter fence
    const addFenceSpan = (x: number, zStart: number, zEnd: number) => {
      const count = 6;
      const step = (zEnd - zStart) / count;
      for (let i = 0; i <= count; i += 1) {
        const z = zStart + i * step;
        const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 1.05, 0.24)), portaTrim);
        pier.position.set(x, 0.66, z);
        pier.castShadow = true;
        buildingsLayer.add(pier);

        if (i < count) {
          const midZ = z + step / 2;
          const curbBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.42, step - 0.18)), portaTrim);
          curbBase.position.set(x, 0.35, midZ);
          buildingsLayer.add(curbBase);
          const grille = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.56, step - 0.22)), ironDark);
          grille.position.set(x, 0.84, midZ);
          buildingsLayer.add(grille);
        }
      }
    };
    addFenceSpan(-5.18, -5.0, 2.8);

    addShophouse(-6.8, -3.55, 2.05, 1.95, 2.5, terracotta, portaTrim, 1, false, false);
    addShophouse(-6.85, 0.15, 2.0, 2.35, 2.45, plasterCream, roofSlate, 1, false, false);

    // Rear grey & navy-blue pillar building
    const rearCenter = new THREE.Group();
    rearCenter.position.set(0, 0.14, 11.75);

    const rcBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 4.3, 1.9)), rearGreyWall);
    rcBody.position.y = 2.15;
    rcBody.castShadow = true;
    rcBody.receiveShadow = true;
    rearCenter.add(rcBody);

    for (const px of [-2.0, -0.34, 2.0]) {
      const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 4.36, 2.02)), rearBluePillar);
      pillar.position.set(px, 2.18, 0);
      pillar.castShadow = true;
      rearCenter.add(pillar);
    }
    const rcBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.42, 0.42, 2.08)), rearBluePillar);
    rcBand.position.set(0, 4.28, 0);
    rearCenter.add(rcBand);

    for (let r = 0; r < 2; r += 1) {
      for (const wx of [-1.15, 0.55, 1.32]) {
        const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.52, 0.06)), windowMat);
        win.position.set(wx, 1.55 + r * 1.15, -0.96);
        rearCenter.add(win);
      }
    }
    buildingsLayer.add(rearCenter);

    const blueFence = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 0.72, 0.06)), fenceBlueMat);
    blueFence.position.set(0, 0.5, 10.35);
    buildingsLayer.add(blueFence);

    addShophouse(6.75, 11.15, 2.4, 2.85, 2.65, plasterCream, roofSlate, -1, true, false);
    addShophouse(-6.75, 10.85, 2.35, 3.15, 2.85, plasterCream, ironDark, 1, false, false);

    // =========================================================================
    // POLES & WIRES LAYER (Continuous along both sides; zero middle cross-wires)
    // =========================================================================
    const poleZs = [-6.0, -2.2, 1.6, 5.4, 9.2];
    const terminalZ = 10.4;
    const eastPoleX = 5.22;
    const westPoleX = -5.42;
    const crossArmY = 3.85;
    const insulatorY = 3.93;
    const secondaryY = 3.52;

    const insulatorGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.044, 0.09, 6));
    const lampHeadGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.07, 0.14));
    const wireAnchorPin = (x: number, y: number, z: number) => {
      const ins = new THREE.Mesh(insulatorGeo, whiteMonument);
      ins.position.set(x, y, z);
      polesLayer.add(ins);
    };

    const addUtilityPole = (px: number, pz: number, roadDir: 1 | -1, compact = false) => {
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.088, 4.1, 8)), poleMat);
      pole.position.set(px, 2.19, pz);
      pole.castShadow = true;
      polesLayer.add(pole);

      if (compact) {
        const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.07, 0.075)), woodDark);
        arm.position.set(px + roadDir * 0.22, crossArmY, pz);
        arm.castShadow = true;
        polesLayer.add(arm);
        const secArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.055, 0.055)), ironDark);
        secArm.position.set(px + roadDir * 0.14, secondaryY, pz);
        polesLayer.add(secArm);
        wireAnchorPin(px + roadDir * 0.4, insulatorY, pz);
        wireAnchorPin(px, insulatorY, pz);
        wireAnchorPin(px + roadDir * 0.22, secondaryY + 0.04, pz);
        return;
      }

      const crossArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.04, 0.07, 0.075)), woodDark);
      crossArm.position.set(px, crossArmY, pz);
      crossArm.castShadow = true;
      polesLayer.add(crossArm);

      const secArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.055, 0.055)), ironDark);
      secArm.position.set(px + roadDir * 0.14, secondaryY, pz);
      polesLayer.add(secArm);

      wireAnchorPin(px - 0.4, insulatorY, pz);
      wireAnchorPin(px, insulatorY, pz);
      wireAnchorPin(px + 0.4, insulatorY, pz);
      wireAnchorPin(px + roadDir * 0.22, secondaryY + 0.04, pz);

      const lampArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.045, 0.045)), ironDark);
      lampArm.position.set(px + roadDir * 0.42, 3.25, pz);
      polesLayer.add(lampArm);

      const lampHead = new THREE.Mesh(lampHeadGeo, ironDark);
      lampHead.position.set(px + roadDir * 0.82, 3.22, pz);
      polesLayer.add(lampHead);
    };

    for (const pz of poleZs) {
      addUtilityPole(eastPoleX, pz, -1);
      addUtilityPole(westPoleX, pz, 1);
    }
    addUtilityPole(eastPoleX, terminalZ, -1, true);
    addUtilityPole(-5.22, terminalZ, 1, true);

    const addWire = (p1: THREE.Vector3, p2: THREE.Vector3, sag: number) => {
      const mid = p1.clone().lerp(p2, 0.5);
      mid.y -= sag;
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const geo = trackGeo(new THREE.TubeGeometry(curve, 16, 0.015, 5, false));
      polesLayer.add(new THREE.Mesh(geo, wireMat));
    };

    for (let i = 0; i < poleZs.length - 1; i += 1) {
      const z1 = poleZs[i];
      const z2 = poleZs[i + 1];
      for (const offset of [-0.4, 0, 0.4]) {
        const sag = offset === 0 ? 0.22 : 0.26 + (offset > 0 ? 0.04 : 0);
        addWire(
          new THREE.Vector3(eastPoleX + offset, insulatorY, z1),
          new THREE.Vector3(eastPoleX + offset, insulatorY, z2),
          sag
        );
        addWire(
          new THREE.Vector3(westPoleX + offset, insulatorY, z1),
          new THREE.Vector3(westPoleX + offset, insulatorY, z2),
          sag
        );
      }
      addWire(
        new THREE.Vector3(eastPoleX - 0.22, secondaryY + 0.04, z1),
        new THREE.Vector3(eastPoleX - 0.22, secondaryY + 0.04, z2),
        0.2
      );
      addWire(
        new THREE.Vector3(westPoleX + 0.22, secondaryY + 0.04, z1),
        new THREE.Vector3(westPoleX + 0.22, secondaryY + 0.04, z2),
        0.2
      );
    }

    const lastZ = poleZs[poleZs.length - 1];
    addWire(new THREE.Vector3(eastPoleX - 0.4, insulatorY, lastZ), new THREE.Vector3(eastPoleX - 0.4, insulatorY, terminalZ), 0.08);
    addWire(new THREE.Vector3(eastPoleX, insulatorY, lastZ), new THREE.Vector3(eastPoleX, insulatorY, terminalZ), 0.07);
    addWire(new THREE.Vector3(eastPoleX - 0.22, secondaryY + 0.04, lastZ), new THREE.Vector3(eastPoleX - 0.22, secondaryY + 0.04, terminalZ), 0.07);
    addWire(new THREE.Vector3(westPoleX + 0.4, insulatorY, lastZ), new THREE.Vector3(-5.22 + 0.4, insulatorY, terminalZ), 0.08);
    addWire(new THREE.Vector3(westPoleX, insulatorY, lastZ), new THREE.Vector3(-5.22, insulatorY, terminalZ), 0.07);
    addWire(new THREE.Vector3(westPoleX + 0.22, secondaryY + 0.04, lastZ), new THREE.Vector3(-5.22 + 0.22, secondaryY + 0.04, terminalZ), 0.07);

    // =========================================================================
    // PROPS LAYER (Monument, Marker, Planters, Lamps, Table, Trees, Hunt, Signal)
    // =========================================================================
    const miniTable = new THREE.Group();
    miniTable.position.set(5.42, 0.14, -1.6);
    const mtTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.05, 0.4)), woodWarm);
    mtTop.position.y = 0.34;
    miniTable.add(mtTop);
    const mtLeg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.32, 0.3)), woodDark);
    mtLeg.position.y = 0.16;
    miniTable.add(mtLeg);
    propsLayer.add(miniTable);

    // Msgr. Jorge Barlin Monument
    const monGroup = new THREE.Group();
    monGroup.position.set(0, 0.17, 5.55);

    const base1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.12, 1.18, 0.16, 20)), whiteMonument);
    base1.position.y = 0.08;
    base1.castShadow = true;
    base1.receiveShadow = true;
    monGroup.add(base1);

    const base2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.88, 0.94, 0.18, 16)), whiteMonument);
    base2.position.y = 0.25;
    base2.castShadow = true;
    monGroup.add(base2);

    for (let i = 0; i < 4; i += 1) {
      const wg = new THREE.Group();
      wg.rotation.y = (i * Math.PI) / 2;
      const wing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.6, 0.68)), whiteMonument);
      wing.position.set(0, 0.56, 0.54);
      wing.castShadow = true;
      wg.add(wing);
      const slopeCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.12, 0.54)), whiteMonument);
      slopeCap.position.set(0, 0.87, 0.48);
      slopeCap.rotation.x = 0.36;
      wg.add(slopeCap);
      monGroup.add(wg);
    }

    const shaftLower = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.54, 0.6, 0.84, 12)), whiteMonument);
    shaftLower.position.y = 0.76;
    shaftLower.castShadow = true;
    monGroup.add(shaftLower);

    const shaftUpper = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.4, 0.48, 0.64, 12)), whiteMonument);
    shaftUpper.position.y = 1.48;
    shaftUpper.castShadow = true;
    monGroup.add(shaftUpper);

    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.42, 0.12, 12)), portaTrim);
    cap.position.y = 1.84;
    cap.castShadow = true;
    monGroup.add(cap);

    const robe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.18, 0.78, 9)), bronzeDark);
    robe.position.y = 2.28;
    robe.castShadow = true;
    monGroup.add(robe);

    const shoulders = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.14, 0.18)), bronzeDark);
    shoulders.position.y = 2.6;
    shoulders.castShadow = true;
    monGroup.add(shoulders);

    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8)), bronzeDark);
    head.position.y = 2.8;
    head.castShadow = true;
    monGroup.add(head);

    const biretta = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.1, 0.08, 4)), bronzeDark);
    biretta.position.y = 2.91;
    monGroup.add(biretta);
    propsLayer.add(monGroup);

    const marker = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.58, 0.22)), whiteMonument);
    marker.position.set(0, 0.46, 3.95);
    marker.castShadow = true;
    propsLayer.add(marker);

    const addPlanter = (x: number, z: number, mat: THREE.MeshStandardMaterial) => {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.15, 0.4, 6)), mat);
      p.position.set(x, 0.36, z);
      p.castShadow = true;
      propsLayer.add(p);
      const shrub = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.22, 0)), flowerGold);
      shrub.position.set(x, 0.68, z);
      propsLayer.add(shrub);
    };
    addPlanter(-0.56, 3.95, planterPink);
    addPlanter(0.72, 4.35, planterBlue);
    addPlanter(-1.18, 5.85, planterPink);

    const lampLights: THREE.PointLight[] = [];
    const addPlazaLamp = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0.17, z);

      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.06, 1.85, 8)), ironDark);
      post.position.y = 0.925;
      post.castShadow = true;
      g.add(post);

      const cross = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.04, 0.04)), ironDark);
      cross.position.y = 1.78;
      g.add(cross);

      for (const bx of [-0.21, 0, 0.21]) {
        const bulb = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(bx === 0 ? 0.085 : 0.068, 8, 6)),
          bulbMat
        );
        bulb.position.set(bx, bx === 0 ? 1.98 : 1.88, 0);
        g.add(bulb);
      }

      const light = new THREE.PointLight(0xffb85c, 0, 7.5, 1.7);
      light.position.set(0, 2.0, 0);
      g.add(light);
      lampLights.push(light);
      propsLayer.add(g);
    };
    addPlazaLamp(-1.26, 6.6);
    addPlazaLamp(1.36, 6.55);
    addPlazaLamp(0.95, 5.05);
    addPlazaLamp(-0.92, 5.05);

    const addStreetLamp = (x: number, z: number) => {
      const light = new THREE.PointLight(0xffc375, 0, 7.2, 1.7);
      light.position.set(x, 3.18, z);
      polesLayer.add(light);
      lampLights.push(light);
    };
    addStreetLamp(eastPoleX - 0.82, -2.2);
    addStreetLamp(eastPoleX - 0.82, 1.6);
    addStreetLamp(westPoleX + 0.82, -2.2);
    addStreetLamp(westPoleX + 0.82, 1.6);

    // Tropical trees with canopy references for wind sway
    const treeCanopies: { group: THREE.Group; phase: number }[] = [];
    const addTree = (x: number, z: number, scale = 1, tint = 0) => {
      const g = new THREE.Group();
      g.position.set(x, 0.14, z);
      g.scale.setScalar(scale);

      const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 0.85, 7)), trunkMat);
      trunk.position.y = 0.425;
      trunk.castShadow = true;
      g.add(trunk);

      const crown = new THREE.Group();
      crown.position.y = 0.85;
      const c1 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.5, 0)), tint % 2 === 0 ? leafDark : leafMid);
      c1.position.set(0, 0.2, 0);
      c1.castShadow = true;
      crown.add(c1);

      const c2 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.36, 0)), leafMid);
      c2.position.set(0.24, 0.43, 0.14);
      c2.castShadow = true;
      crown.add(c2);

      g.add(crown);
      treeCanopies.push({ group: crown, phase: Math.random() * Math.PI * 2 });
      propsLayer.add(g);
    };

    addTree(-6.45, -5.85, 1.0, 0);
    addTree(-6.55, -2.0, 0.9, 1);
    addTree(-6.45, 2.4, 0.95, 0);
    addTree(6.45, -6.2, 1.0, 1);
    addTree(6.35, 7.6, 0.88, 0);
    addTree(-6.35, 7.6, 0.9, 1);

    // =========================================================================
    // D.A.L.D.A.L MINI PROP-HUNT PROPS (visible when Prop Hunt mode is active)
    // =========================================================================
    const huntProps: HuntPropUnit[] = [];
    const huntRingGeo = trackGeo(new THREE.RingGeometry(0.34, 0.44, 24));
    huntRingGeo.rotateX(-Math.PI / 2);
    const trashMat = registerMat(0x2d3038, 0.48, 0.2);

    const buildHuntProp = (id: string, name: string, pos: [number, number, number]) => {
      const g = new THREE.Group();
      g.position.set(...pos);
      g.visible = false;
      const hitMeshes: THREE.Object3D[] = [];

      if (id === 'chair') {
        const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.06, 0.36)), woodWarm);
        seat.position.y = 0.28;
        const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.38, 0.06)), woodWarm);
        back.position.set(0, 0.48, -0.15);
        g.add(seat, back);
        for (const [lx, lz] of [
          [-0.14, -0.14],
          [0.14, -0.14],
          [-0.14, 0.14],
          [0.14, 0.14],
        ]) {
          const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.28, 0.05)), woodDark);
          leg.position.set(lx, 0.14, lz);
          g.add(leg);
        }
        hitMeshes.push(seat, back);
      } else if (id === 'table') {
        const top = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.06, 0.44)), woodWarm);
        top.position.y = 0.42;
        const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.4, 0.34)), ironDark);
        frame.position.y = 0.2;
        g.add(top, frame);
        hitMeshes.push(top, frame);
      } else if (id === 'trash') {
        const bag = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.24, 1)), trashMat);
        bag.scale.set(1, 1.15, 0.95);
        bag.position.y = 0.24;
        const tie = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.09, 0.14, 7)), trashMat);
        tie.position.y = 0.5;
        g.add(bag, tie);
        hitMeshes.push(bag, tie);
      } else if (id === 'sign') {
        const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.04, 0.92, 6)), ironDark);
        post.position.y = 0.46;
        const plate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.24, 0.05)), brassGold);
        plate.position.y = 0.86;
        g.add(post, plate);
        hitMeshes.push(post, plate);
      } else {
        const seat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.18, 0.08, 10)), terracotta);
        seat.position.y = 0.32;
        const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.16, 0.28, 8)), woodDark);
        base.position.y = 0.14;
        g.add(seat, base);
        hitMeshes.push(seat, base);
      }

      for (const m of g.children) {
        if ((m as THREE.Mesh).isMesh) m.castShadow = true;
      }

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xffd166,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      materialsToDispose.push(ringMat);
      const ring = new THREE.Mesh(huntRingGeo, ringMat);
      ring.position.y = 0.03;
      g.add(ring);

      propsLayer.add(g);
      huntProps.push({ id, name, group: g, ring, found: false, popTime: 0, hitMeshes });
    };
    for (const spec of HUNT_PROP_SPECS) {
      buildHuntProp(spec.id, spec.name, spec.pos);
    }

    // =========================================================================
    // TRAPIKO TRAFFIC CONTROL SIGNAL (beside east fork curb — outside lane!)
    // =========================================================================
    const signalGroup = new THREE.Group();
    signalGroup.position.set(4.58, 0.14, 1.4);
    signalGroup.visible = false;

    const sigPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.06, 2.35, 8)), ironDark);
    sigPost.position.y = 1.175;
    sigPost.castShadow = true;
    signalGroup.add(sigPost);

    const sigBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.56, 0.32)), ironDark);
    sigBox.position.y = 2.48;
    sigBox.castShadow = true;
    signalGroup.add(sigBox);

    const sigOrbMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    materialsToDispose.push(sigOrbMat);
    const sigOrb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 16, 12)), sigOrbMat);
    sigOrb.position.set(-0.14, 2.48, 0);
    signalGroup.add(sigOrb);

    const sigOrbBack = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 16, 12)), sigOrbMat);
    sigOrbBack.position.set(0.14, 2.48, 0);
    signalGroup.add(sigOrbBack);

    const sigHitMeshes: THREE.Object3D[] = [sigBox, sigOrb, sigOrbBack];
    propsLayer.add(signalGroup);

    // Subtle white stop line on east lane when Trapiko is active
    const stopStripeMat = new THREE.MeshBasicMaterial({
      color: 0xfff8ea,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    materialsToDispose.push(stopStripeMat);
    const stopStripe = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 0.22)), stopStripeMat);
    stopStripe.rotation.x = -Math.PI / 2;
    stopStripe.position.set(2.8, 0.032, 1.4);
    stopStripe.visible = false;
    terrainLayer.add(stopStripe);

    // =========================================================================
    // VEHICLES LAYER (Uniform spacing, no kalesa, additive headlight cones)
    // =========================================================================
    const trafficCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-2.1, 0.015, -4.55),
        new THREE.Vector3(2.1, 0.015, -4.55),
        new THREE.Vector3(2.6, 0.015, -1.6),
        new THREE.Vector3(2.85, 0.015, 2.2),
        new THREE.Vector3(3.4, 0.015, 5.2),
        new THREE.Vector3(3.2, 0.015, 8.45),
        new THREE.Vector3(0.0, 0.015, 8.8),
        new THREE.Vector3(-3.2, 0.015, 8.45),
        new THREE.Vector3(-3.4, 0.015, 5.2),
        new THREE.Vector3(-2.85, 0.015, 2.2),
        new THREE.Vector3(-2.6, 0.015, -1.6),
      ],
      true,
      'catmullrom',
      0.42
    );

    // Locate exact spline parameter t closest to the east-lane Trapiko stop line (z ≈ 1.4)
    let stopT = 0.25;
    let bestStopDist = Infinity;
    for (let i = 0; i < 200; i += 1) {
      const sampleT = i / 200;
      const p = trafficCurve.getPointAt(sampleT, _tempPos);
      if (p.x > 0.5) {
        const d = Math.abs(p.z - 1.4);
        if (d < bestStopDist) {
          bestStopDist = d;
          stopT = sampleT;
        }
      }
    }
    const stopPoint = trafficCurve.getPointAt(stopT, new THREE.Vector3());
    stopStripe.position.set(stopPoint.x, 0.032, stopPoint.z);

    const vehicles: VehicleUnit[] = [];
    const clickableBodies: THREE.Object3D[] = [];
    const bodyToVehicle = new Map<THREE.Object3D, VehicleUnit>();

    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 10));
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = registerMat(0x1f1e1c, 0.92, 0.05);
    const hornRingGeo = trackGeo(new THREE.RingGeometry(0.42, 0.54, 24));
    hornRingGeo.rotateX(-Math.PI / 2);

    const createVehicle = (
      hex: number,
      length: number,
      height: number,
      t: number,
      speed: number,
      isJeepney = false
    ) => {
      const g = new THREE.Group();
      const bodyMat = registerMat(hex, 0.36, 0.24);

      const lower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, height * 0.54, length)), bodyMat);
      lower.position.y = 0.14 + height * 0.27;
      lower.castShadow = true;
      g.add(lower);

      const cabinLen = isJeepney ? length * 0.82 : length * 0.56;
      const cabin = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.58, height * 0.48, cabinLen)),
        isJeepney ? whiteMonument : bodyMat
      );
      cabin.position.set(0, 0.14 + height * 0.72, -0.05);
      cabin.castShadow = true;
      g.add(cabin);

      if (isJeepney) {
        const stripe = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.6, 0.075, cabinLen * 0.96)),
          awningRed
        );
        stripe.position.set(0, 0.14 + height * 0.97, -0.05);
        g.add(stripe);
      }

      const hlGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.07, 0.04));
      for (const hx of [-0.18, 0.18]) {
        const hl = new THREE.Mesh(hlGeo, headlightMat);
        hl.position.set(hx, 0.28, length / 2 + 0.01);
        g.add(hl);
      }

      for (const [wx, wz] of [
        [-0.3, length * 0.3],
        [0.3, length * 0.3],
        [-0.3, -length * 0.3],
        [0.3, -length * 0.3],
      ]) {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(wx, 0.12, wz);
        g.add(w);
      }

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x3b6bff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      materialsToDispose.push(ringMat);
      const ring = new THREE.Mesh(hornRingGeo, ringMat);
      ring.position.y = 0.04;
      g.add(ring);

      const unit: VehicleUnit = {
        group: g,
        t,
        baseSpeed: speed,
        currentSpeed: speed,
        hopTime: 0,
        ring,
      };
      vehicles.push(unit);
      clickableBodies.push(lower, cabin);
      bodyToVehicle.set(lower, unit);
      bodyToVehicle.set(cabin, unit);
      vehiclesLayer.add(g);
    };

    const UNIFORM_SPEED = 0.036;
    createVehicle(0xd49a3a, 1.48, 0.72, 0.0, UNIFORM_SPEED, true);
    createVehicle(0xcf3a22, 1.02, 0.5, 0.25, UNIFORM_SPEED, false);
    createVehicle(0x3f5366, 1.1, 0.52, 0.5, UNIFORM_SPEED, false);
    createVehicle(0xeee8da, 1.24, 0.64, 0.75, UNIFORM_SPEED, false);

    // =========================================================================
    // STREET LIFE: Circling Cathedral Doves + Drifting Clouds + Rain Streaks
    // =========================================================================
    const birds: BirdUnit[] = [];
    const birdBodyGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.05, 0.16));
    const birdWingGeo = trackGeo(new THREE.BoxGeometry(0.2, 0.02, 0.1));
    birdWingGeo.translate(0.1, 0, 0);
    for (let i = 0; i < 6; i += 1) {
      const bg = new THREE.Group();
      const body = new THREE.Mesh(birdBodyGeo, birdMat);
      const lw = new THREE.Mesh(birdWingGeo, birdMat);
      lw.position.set(0.02, 0.02, 0);
      const rw = new THREE.Mesh(birdWingGeo, birdMat);
      rw.scale.x = -1;
      rw.position.set(-0.02, 0.02, 0);
      bg.add(body, lw, rw);
      scene.add(bg);
      birds.push({
        group: bg,
        leftWing: lw,
        rightWing: rw,
        angle: (i / 6) * Math.PI * 2,
        radius: 2.3 + (i % 3) * 0.9,
        speed: 0.48 + (i % 2) * 0.14,
        baseY: 6.2 + (i % 3) * 0.6,
        phase: i * 1.1,
      });
    }

    const clouds: CloudUnit[] = [];
    const puffGeo = trackGeo(new THREE.DodecahedronGeometry(1, 0));
    const cloudSpecs: [number, number, number, number][] = [
      [-11, 11.2, -13, 0.65],
      [9, 12.1, -9, 0.55],
      [-6, 10.8, 3, 0.45],
      [12, 11.6, 8, 0.6],
      [-13, 12.4, 11, 0.5],
    ];
    for (const [cx, cy, cz, spd] of cloudSpecs) {
      const cg = new THREE.Group();
      cg.position.set(cx, cy, cz);
      const p1 = new THREE.Mesh(puffGeo, cloudMat);
      p1.scale.set(2.0, 0.72, 1.35);
      const p2 = new THREE.Mesh(puffGeo, cloudMat);
      p2.scale.set(1.2, 0.85, 1.05);
      p2.position.set(-1.1, 0.25, 0.1);
      const p3 = new THREE.Mesh(puffGeo, cloudMat);
      p3.scale.set(1.3, 0.78, 1.0);
      p3.position.set(1.15, 0.18, -0.1);
      cg.add(p1, p2, p3);
      scene.add(cg);
      clouds.push({ group: cg, speed: spd, baseZ: cz });
    }

    // Rain particle streaks (420 slanted segments)
    const RAIN_COUNT = 420;
    const rainPositions = new Float32Array(RAIN_COUNT * 6);
    const rainDrops: { x: number; y: number; z: number; spd: number }[] = [];
    for (let i = 0; i < RAIN_COUNT; i += 1) {
      const x = (Math.random() - 0.5) * 20;
      const y = Math.random() * 14;
      const z = (Math.random() - 0.5) * 28 + 0.5;
      const spd = 12 + Math.random() * 6;
      rainDrops.push({ x, y, z, spd });
      const idx = i * 6;
      rainPositions[idx] = x;
      rainPositions[idx + 1] = y;
      rainPositions[idx + 2] = z;
      rainPositions[idx + 3] = x + 0.14;
      rainPositions[idx + 4] = y - 0.75;
      rainPositions[idx + 5] = z + 0.08;
    }
    const rainGeo = trackGeo(new THREE.BufferGeometry());
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xd9e8ff,
      transparent: true,
      opacity: 0.52,
    });
    materialsToDispose.push(rainMat);
    const rainLines = new THREE.LineSegments(rainGeo, rainMat);
    rainLines.visible = false;
    scene.add(rainLines);

    // =========================================================================
    // SHADING & ENVIRONMENT CONTROLLERS
    // =========================================================================
    const setWireframeFlag = (isWire: boolean) => {
      for (const entry of trackedMaterials) {
        entry.mat.wireframe = isWire;
        if (isWire) entry.mat.color.setHex(entry.litColor);
      }
      roadMat.wireframe = isWire;
      plazaMat.wireframe = isWire;
      signBoardMat.wireframe = isWire;
      windowMat.wireframe = isWire;
      bulbMat.wireframe = isWire;
      headlightMat.wireframe = isWire;
      wireMat.wireframe = isWire;
    };

    const applyShading = (mode: ShadingMode) => {
      const isWire = mode === 'wireframe';
      const isClay = mode === 'clay';
      for (const entry of trackedMaterials) {
        entry.mat.wireframe = isWire;
        entry.mat.color.setHex(isClay ? 0xc8c6c2 : entry.litColor);
      }
      roadMat.wireframe = isWire;
      plazaMat.wireframe = isWire;
      signBoardMat.wireframe = isWire;
      windowMat.wireframe = isWire;
      bulbMat.wireframe = isWire;
      headlightMat.wireframe = isWire;
      wireMat.wireframe = isWire;
      if (isClay) {
        roadMat.map = null;
        plazaMat.map = null;
        signBoardMat.map = null;
        roadMat.color.setHex(0xb4b2ad);
        plazaMat.color.setHex(0xc2c0bb);
        signBoardMat.color.setHex(0xc8c6c2);
      } else {
        roadMat.map = roadTex;
        plazaMat.map = plazaTex;
        signBoardMat.map = shopSignTex;
        roadMat.color.setHex(0xffffff);
        plazaMat.color.setHex(0xffffff);
        signBoardMat.color.setHex(0xffffff);
      }
      roadMat.needsUpdate = true;
      plazaMat.needsUpdate = true;
      signBoardMat.needsUpdate = true;
    };
    applyShadingRef.current = applyShading;

    const applyEnvironment = (t: TimeMode, w: WeatherPreset) => {
      const isRain = w === 'rain';
      const isHaze = w === 'haze';

      let bgHex = 0xe4bfa6;
      if (t === 'day') {
        bgHex = isRain ? 0xb4c0cc : isHaze ? 0xe7d9c2 : 0xe6e0d4;
        hemiLight.color.setHex(isRain ? 0xcfdbe8 : 0xfff9ee);
        hemiLight.groundColor.setHex(0xb8aea0);
        hemiLight.intensity = isRain ? 0.85 : 1.05;
        sunLight.color.setHex(0xfff3dc);
        sunLight.intensity = isRain ? 0.85 : isHaze ? 1.45 : 2.0;
        sunLight.position.set(16, 22, 12);
        fillLight.intensity = 0.65;
        windowMat.emissiveIntensity = isRain ? 0.45 : 0;
        bulbMat.emissiveIntensity = isRain ? 0.8 : 0;
        headlightMat.emissiveIntensity = isRain ? 1.1 : 0.1;
        portaLight.intensity = isRain ? 1.4 : 0;
        for (const l of lampLights) l.intensity = isRain ? 1.2 : 0;
        cloudMat.color.setHex(isRain ? 0x7b8896 : 0xffffff);
      } else if (t === 'sunset') {
        bgHex = isRain ? 0x777684 : isHaze ? 0xdcb49a : 0xe4bfa6;
        hemiLight.color.setHex(isRain ? 0xa3a3b8 : 0xffd2a8);
        hemiLight.groundColor.setHex(0x5e433c);
        hemiLight.intensity = isRain ? 0.78 : 0.95;
        sunLight.color.setHex(0xff9b5a);
        sunLight.intensity = isRain ? 0.9 : isHaze ? 1.6 : 2.25;
        sunLight.position.set(-14, 9.5, -18);
        fillLight.intensity = 0.58;
        windowMat.emissiveIntensity = 0.65;
        bulbMat.emissiveIntensity = 1.4;
        headlightMat.emissiveIntensity = 1.1;
        portaLight.intensity = 2.6;
        for (const l of lampLights) l.intensity = 1.9;
        cloudMat.color.setHex(isRain ? 0x62606e : 0xffe2cc);
      } else {
        bgHex = isRain ? 0x11151d : isHaze ? 0x262936 : 0x1b202b;
        hemiLight.color.setHex(0x4b5c80);
        hemiLight.groundColor.setHex(0x17181d);
        hemiLight.intensity = isRain ? 0.58 : 0.65;
        sunLight.color.setHex(0x8aa4d6);
        sunLight.intensity = isRain ? 0.45 : 0.7;
        sunLight.position.set(10, 18, -10);
        fillLight.intensity = 0.36;
        windowMat.emissiveIntensity = 1.3;
        bulbMat.emissiveIntensity = 2.4;
        headlightMat.emissiveIntensity = 1.9;
        portaLight.intensity = 5.4;
        for (const l of lampLights) l.intensity = 4.2;
        cloudMat.color.setHex(0x3a4354);
      }

      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.Fog(bgHex, isHaze ? 16 : isRain ? 22 : 38, isHaze ? 48 : isRain ? 56 : 78);
      renderer.setClearColor(bgHex, 1);

      // Wet asphalt & puddles during rain
      rainLines.visible = isRain;
      puddlesGroup.visible = isRain;
      roadMat.roughness = isRain ? 0.24 : 0.94;
      roadMat.metalness = isRain ? 0.22 : 0.02;
    };
    applyEnvRef.current = applyEnvironment;

    // Imperative toggles wired to React UI
    setPropHuntImplRef.current = (active: boolean) => {
      for (const hp of huntProps) {
        hp.group.visible = active && !hp.found;
      }
    };
    resetPropHuntImplRef.current = () => {
      for (const hp of huntProps) {
        hp.found = false;
        hp.popTime = 0;
        hp.group.scale.setScalar(1);
        hp.group.visible = propHuntRef.current;
      }
    };
    setTrapikoImplRef.current = (active: boolean, stop: boolean) => {
      signalGroup.visible = active;
      stopStripe.visible = active;
      const color = stop ? 0xef4444 : 0x22c55e;
      sigOrbMat.color.setHex(color);
      sigOrbMat.emissive.setHex(color);
    };

    // Camera reset / focus / First-Person Walk Mode
    let resetActive = false;
    let walkYaw = 0; // 0 = facing +Z (south toward Plaza Barlin statue!)
    let walkPitch = -0.04;
    let savedOrbitPos = new THREE.Vector3(...DEFAULT_CAM_POS);
    let savedOrbitTarget = new THREE.Vector3(...DEFAULT_CAM_TARGET);
    const pressedKeys = new Set<string>();

    const onWalkKeyDown = (e: KeyboardEvent) => {
      pressedKeys.add(e.code);
    };
    const onWalkKeyUp = (e: KeyboardEvent) => {
      pressedKeys.delete(e.code);
    };
    window.addEventListener('keydown', onWalkKeyDown);
    window.addEventListener('keyup', onWalkKeyUp);

    setWalkModeImplRef.current = (enabled: boolean) => {
      if (enabled) {
        resetActive = false;
        savedOrbitPos.copy(camera.position);
        savedOrbitTarget.copy(controls.target);
        controls.enabled = false;
        camera.position.set(0, 1.65, -4.6);
        walkYaw = 0;
        walkPitch = -0.05;
        camera.lookAt(
          camera.position.x + Math.sin(walkYaw) * Math.cos(walkPitch),
          camera.position.y + Math.sin(walkPitch),
          camera.position.z + Math.cos(walkYaw) * Math.cos(walkPitch)
        );
      } else {
        controls.enabled = true;
        camera.position.copy(savedOrbitPos);
        controls.target.copy(savedOrbitTarget);
        controls.update();
      }
    };

    resetCamRef.current = () => {
      if (walkModeRef.current) {
        camera.position.set(0, 1.65, -4.6);
        walkYaw = 0;
        walkPitch = -0.05;
        return;
      }
      _targetPos.set(...DEFAULT_CAM_POS);
      _targetLook.set(...DEFAULT_CAM_TARGET);
      resetActive = true;
    };
    focusCamRef.current = (pos, target) => {
      if (walkModeRef.current) return;
      _targetPos.set(...pos);
      _targetLook.set(...target);
      resetActive = true;
    };
    const handleControlStart = () => {
      resetActive = false;
    };
    controls.addEventListener('start', handleControlStart);

    // Raycast clicks (Vehicles, Hunt Props, Trapiko Signal) + Walk drag-to-look
    const raycaster = new THREE.Raycaster();
    let downX = 0;
    let downY = 0;
    let draggingWalk = false;
    let lastDragX = 0;
    let lastDragY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      if (walkModeRef.current) {
        draggingWalk = true;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (walkModeRef.current && draggingWalk) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        walkYaw -= dx * 0.0045;
        walkPitch = Math.max(-0.6, Math.min(0.6, walkPitch - dy * 0.004));
        canvas.style.cursor = 'grabbing';
        return;
      }
      if (e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      raycaster.setFromCamera(_pointerNdc, camera);

      let hover = false;
      if (trapikoActiveRef.current && raycaster.intersectObjects(sigHitMeshes, false).length > 0) {
        hover = true;
      } else if (propHuntRef.current) {
        for (const hp of huntProps) {
          if (!hp.found && raycaster.intersectObjects(hp.hitMeshes, false).length > 0) {
            hover = true;
            break;
          }
        }
      }
      if (!hover && raycaster.intersectObjects(clickableBodies, false).length > 0) hover = true;
      canvas.style.cursor = hover ? 'pointer' : walkModeRef.current ? 'crosshair' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      draggingWalk = false;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = canvas.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      raycaster.setFromCamera(_pointerNdc, camera);

      // Priority 1: Trapiko traffic signal toggle
      if (trapikoActiveRef.current && raycaster.intersectObjects(sigHitMeshes, false).length > 0) {
        setTrapikoStop((prev) => {
          const next = !prev;
          audioRef.current?.playSignalToggle(next);
          return next;
        });
        return;
      }

      // Priority 2: D.A.L.D.A.L hidden prop-hunt items
      if (propHuntRef.current) {
        for (const hp of huntProps) {
          if (hp.found) continue;
          if (raycaster.intersectObjects(hp.hitMeshes, false).length > 0) {
            hp.found = true;
            hp.popTime = 0.28;
            audioRef.current?.playFoundChime();
            const totalFound = huntProps.filter((p) => p.found).length;
            setFoundCount(totalFound);
            if (totalFound === huntProps.length) {
              audioRef.current?.playVictory();
              onToast?.(`Found all ${huntProps.length} hidden D.A.L.D.A.L props!`);
            } else {
              onToast?.(`Spotted ${hp.name} (${totalFound}/${huntProps.length})`);
            }
            return;
          }
        }
      }

      // Priority 3: Vehicle click-to-hop + jeepney horn
      const hits = raycaster.intersectObjects(clickableBodies, false);
      if (hits.length > 0) {
        const unit = bodyToVehicle.get(hits[0].object);
        if (unit) {
          unit.hopTime = 0.5;
          audioRef.current?.playJeepneyHorn();
        }
      }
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
    let elapsedClock = 0;

    const afterDraw = createAfterDraw(renderer.getContext(), (id) => {
      timerId = id;
    });

    const renderFrame = (dt: number) => {
      elapsedClock += dt;

      // Layer visibility + smooth vertical Exploded View damping
      const lv = layersRef.current;
      terrainLayer.visible = lv.terrain;
      buildingsLayer.visible = lv.buildings;
      vehiclesLayer.visible = lv.vehicles;
      polesLayer.visible = lv.poles;
      propsLayer.visible = lv.props;

      const exp = explodeRef.current;
      terrainLayer.position.y = THREE.MathUtils.damp(terrainLayer.position.y, exp * -1.2, 8, dt);
      buildingsLayer.position.y = THREE.MathUtils.damp(buildingsLayer.position.y, exp * 2.0, 8, dt);
      vehiclesLayer.position.y = THREE.MathUtils.damp(vehiclesLayer.position.y, exp * 0.9, 8, dt);
      polesLayer.position.y = THREE.MathUtils.damp(polesLayer.position.y, exp * 3.4, 8, dt);
      propsLayer.position.y = THREE.MathUtils.damp(propsLayer.position.y, exp * 1.6, 8, dt);

      // Traffic simulation with Trapiko stop signal & anti-overlap queuing
      const isStop = trapikoActiveRef.current && trapikoStopRef.current;
      const MIN_GAP = 0.145;
      for (let i = 0; i < vehicles.length; i += 1) {
        const u = vehicles[i];
        let targetSpeed = u.baseSpeed;

        if (isStop) {
          // Stop cleanly right before the fork stop line
          const dToStop = forwardDist(u.t, stopT);
          if (dToStop > 0.004 && dToStop < 0.06) {
            targetSpeed = 0;
          }
          // Maintain safe headway behind any vehicle directly ahead
          for (let j = 0; j < vehicles.length; j += 1) {
            if (i === j) continue;
            const gap = forwardDist(u.t, vehicles[j].t);
            if (gap > 0 && gap < MIN_GAP) {
              targetSpeed = 0;
              break;
            }
          }
        }

        u.currentSpeed = THREE.MathUtils.damp(u.currentSpeed, targetSpeed, 7, dt);

        if (!reduced && playingRef.current) {
          const prevT = u.t;
          u.t = (u.t + u.currentSpeed * dt) % 1;
          if (trapikoActiveRef.current) {
            const wasBefore = forwardDist(prevT, stopT) < 0.05 && forwardDist(prevT, stopT) > 0;
            const nowAfter = forwardDist(stopT, u.t) < 0.05;
            if (wasBefore && nowAfter && u.currentSpeed > 0.005) {
              setClearedCount((c) => c + 1);
            }
          }
        }

        const pt = trafficCurve.getPointAt(u.t, _tempPos);
        const tan = trafficCurve.getTangentAt(u.t);
        u.group.rotation.y = Math.atan2(tan.x, tan.z);

        let hopY = 0;
        const rMat = u.ring.material as THREE.MeshBasicMaterial;
        if (u.hopTime > 0) {
          u.hopTime = Math.max(0, u.hopTime - dt);
          const p = 1 - u.hopTime / 0.5;
          hopY = Math.sin(p * Math.PI) * 0.45;
          u.ring.visible = true;
          u.ring.scale.setScalar(1 + p * 2.2);
          rMat.opacity = (1 - p) * 0.72;
        } else {
          u.ring.visible = false;
        }
        u.group.position.set(pt.x, pt.y + hopY, pt.z);
      }

      // Hidden prop-hunt gentle pulse & pop-out animation
      for (const hp of huntProps) {
        if (hp.popTime > 0) {
          hp.popTime = Math.max(0, hp.popTime - dt);
          const s = hp.popTime / 0.28;
          hp.group.scale.setScalar(1 + (1 - s) * 0.35);
          if (hp.popTime === 0) hp.group.visible = false;
        } else if (hp.group.visible) {
          const pulse = 1 + Math.sin(elapsedClock * 3.4) * 0.14;
          hp.ring.scale.setScalar(pulse);
        }
      }

      // Animated street life: Cathedral doves, drifting clouds, swaying trees, falling rain
      if (!reduced) {
        for (const b of birds) {
          b.angle += b.speed * dt;
          b.group.position.set(
            Math.cos(b.angle) * b.radius,
            b.baseY + Math.sin(elapsedClock * 1.4 + b.phase) * 0.32,
            -9.8 + Math.sin(b.angle) * (b.radius * 0.72)
          );
          b.group.rotation.y = -b.angle;
          const flap = Math.sin(elapsedClock * 11 + b.phase) * 0.58;
          b.leftWing.rotation.z = flap;
          b.rightWing.rotation.z = -flap;
        }

        for (const cl of clouds) {
          cl.group.position.x += cl.speed * dt;
          if (cl.group.position.x > 16) cl.group.position.x = -16;
          cl.group.position.z = cl.baseZ + Math.sin(elapsedClock * 0.2 + cl.baseZ) * 0.4;
        }

        const swayAmp = weatherRef.current === 'rain' ? 0.085 : 0.028;
        const swaySpd = weatherRef.current === 'rain' ? 3.2 : 1.4;
        for (const tc of treeCanopies) {
          tc.group.rotation.z = Math.sin(elapsedClock * swaySpd + tc.phase) * swayAmp;
        }

        if (weatherRef.current === 'rain') {
          const attr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
          const arr = attr.array as Float32Array;
          for (let i = 0; i < RAIN_COUNT; i += 1) {
            const drop = rainDrops[i];
            drop.y -= drop.spd * dt;
            if (drop.y < 0.05) {
              drop.y = 12 + Math.random() * 2;
              drop.x = (Math.random() - 0.5) * 20;
              drop.z = (Math.random() - 0.5) * 28 + 0.5;
            }
            const idx = i * 6;
            arr[idx] = drop.x;
            arr[idx + 1] = drop.y;
            arr[idx + 2] = drop.z;
            arr[idx + 3] = drop.x + 0.14;
            arr[idx + 4] = drop.y - 0.75;
            arr[idx + 5] = drop.z + 0.08;
          }
          attr.needsUpdate = true;
        }
      }

      // Camera update: Walk Mode vs. OrbitControls
      if (walkModeRef.current) {
        let moveF = 0;
        let moveR = 0;
        if (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp')) moveF += 1;
        if (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown')) moveF -= 1;
        if (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight')) moveR += 1;
        if (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft')) moveR -= 1;

        if (moveF !== 0 || moveR !== 0) {
          const moveSpeed = 4.2 * dt;
          _walkForward.set(Math.sin(walkYaw), 0, Math.cos(walkYaw));
          _walkRight.set(-Math.cos(walkYaw), 0, Math.sin(walkYaw));
          let nx = camera.position.x + (_walkForward.x * moveF + _walkRight.x * moveR) * moveSpeed;
          let nz = camera.position.z + (_walkForward.z * moveF + _walkRight.z * moveR) * moveSpeed;
          nx = Math.max(-4.35, Math.min(4.35, nx));
          nz = Math.max(-5.6, Math.min(9.5, nz));
          // Keep walker cleanly outside Msgr. Jorge Barlin monument base
          const dx = nx;
          const dz = nz - 5.55;
          const dist = Math.hypot(dx, dz);
          if (dist < 1.55) {
            const push = 1.55 / Math.max(dist, 0.001);
            nx = dx * push;
            nz = 5.55 + dz * push;
          }
          camera.position.set(nx, 1.65, nz);
        }
        camera.lookAt(
          camera.position.x + Math.sin(walkYaw) * Math.cos(walkPitch),
          camera.position.y + Math.sin(walkPitch),
          camera.position.z + Math.cos(walkYaw) * Math.cos(walkPitch)
        );
      } else {
        if (resetActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 6, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 6, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 6, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 6, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 6, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 6, dt);
          if (camera.position.distanceTo(_targetPos) < 0.05) resetActive = false;
        }
        controls.update();
      }

      const viewW = container.clientWidth || 640;
      const viewH = container.clientHeight || 420;

      if (shadingRef.current === 'compare') {
        const splitPx = Math.max(0, Math.min(viewW, Math.round(viewW * splitRef.current)));
        renderer.setScissorTest(true);

        setWireframeFlag(true);
        renderer.setViewport(0, 0, viewW, viewH);
        renderer.setScissor(0, 0, splitPx, viewH);
        renderer.render(scene, camera);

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
      if (showPinsRef.current && !walkModeRef.current) {
        LANDMARKS.forEach((lm, idx) => {
          const el = pinElsRef.current[idx];
          if (!el) return;
          _projVec.set(lm.pinPos[0], lm.pinPos[1], lm.pinPos[2]).project(camera);
          const inFront = _projVec.z >= -1 && _projVec.z <= 1;
          const px = (_projVec.x * 0.5 + 0.5) * viewW;
          const py = (-_projVec.y * 0.5 + 0.5) * viewH;
          if (inFront && px >= 20 && px <= viewW - 20 && py >= 20 && py <= viewH - 20) {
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
        link.download = `barlin-street-${shadingRef.current}-${timeRef.current}-${weatherRef.current}.png`;
        link.click();
        audioRef.current?.playClick(760);
        onToast?.('Saved Barlin Street snapshot (PNG)');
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
    applyEnvironment(timeRef.current, weatherRef.current);
    renderFrame(0.016);
    scheduleNext();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      observer.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      window.removeEventListener('keydown', onWalkKeyDown);
      window.removeEventListener('keyup', onWalkKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', updateSize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      roadTex.dispose();
      plazaTex.dispose();
      shadowTex.dispose();
      shopSignTex.dispose();
      envTex.dispose();
      for (const m of materialsToDispose) m.dispose();
      for (const entry of trackedMaterials) entry.mat.dispose();
      for (const g of geometriesToDispose) g.dispose();
      renderer.dispose();

      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      audioRef.current?.setEnabled(next, timeMode, weather);
      onToast?.(next ? 'Barlin Street ambient sound on' : 'Ambient sound muted');
      return next;
    });
  };

  const handleReset = () => {
    setShading('lit');
    setTimeMode('sunset');
    setWeather('clear');
    setPlaying(true);
    setAutoOrbit(false);
    setWalkMode(false);
    setActiveLandmark(null);
    setSplitRatio(0.5);
    setLayers(DEFAULT_LAYERS);
    setExplode(0);
    audioRef.current?.playClick(520);
    resetCamRef.current?.();
  };

  const handleTogglePropHunt = () => {
    setPropHuntActive((prev) => {
      const next = !prev;
      if (next) {
        setFoundCount(0);
        setHuntElapsed(0);
        setActiveLandmark(null);
        resetPropHuntImplRef.current?.();
        onToast?.('D.A.L.D.A.L Prop Hunt started — spot all 5 hidden props!');
      }
      audioRef.current?.playClick(next ? 700 : 480);
      return next;
    });
  };

  const handleReplayPropHunt = () => {
    setFoundCount(0);
    setHuntElapsed(0);
    resetPropHuntImplRef.current?.();
    audioRef.current?.playClick(700);
  };

  const handleToggleTrapiko = () => {
    setTrapikoActive((prev) => {
      const next = !prev;
      setTrapikoStop(false);
      if (next) {
        setClearedCount(0);
        onToast?.('Trapiko active — click the signal or press Space to HOLD/GO!');
      }
      audioRef.current?.playClick(next ? 660 : 480);
      return next;
    });
  };

  const handleSelectLandmark = (lm: LandmarkSpec) => {
    if (walkMode) setWalkMode(false);
    setActiveLandmark((prev) => {
      if (prev?.id === lm.id) {
        audioRef.current?.playClick(480);
        resetCamRef.current?.();
        return null;
      }
      setAutoOrbit(false);
      focusCamRef.current?.(lm.camPos, lm.camTarget);
      if (lm.id === 'porta-mariae' || lm.id === 'cathedral') {
        audioRef.current?.playCathedralChime(0.45);
      } else if (lm.id === 'traffic-loop') {
        audioRef.current?.playJeepneyHorn();
      } else {
        audioRef.current?.playClick(680);
      }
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

  const toggleLayer = (key: LayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
    audioRef.current?.playClick(560);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)]">
            Interactive 3D · Naga City Corridor
          </p>
          <h2 className="text-[clamp(1.75rem,3vw,2.6rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--navy)]">
            Barlin Street — Porta Mariae to Plaza Barlin
          </h2>
          <p className="text-[14.5px] sm:text-[15px] text-[var(--muted)] leading-[1.6]">
            Walk the corridor at eye level, switch weather to tropical <span className="font-semibold text-[var(--navy)]">Rain</span> or <span className="font-semibold text-[var(--navy)]">Haze</span>, play the <span className="font-semibold text-[var(--navy)]">Prop Hunt</span> or <span className="font-semibold text-[var(--navy)]">Trapiko</span> signal mini-games, or inspect individual layers with <span className="font-semibold text-[var(--navy)]">Explode</span>.
          </p>
        </div>
      </div>

      {/* Quick Landmark Tour Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--muted)] mr-1">
          Tour:
        </span>
        {LANDMARKS.map((lm) => {
          const active = activeLandmark?.id === lm.id;
          return (
            <button
              key={lm.id}
              type="button"
              onClick={() => handleSelectLandmark(lm)}
              className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--paper)] text-[var(--navy)] border-[var(--line)] hover:border-[var(--line-strong)]'
              }`}
            >
              <MapPin className="w-3 h-3 shrink-0" />
              <span>{lm.label}</span>
            </button>
          );
        })}
      </div>

      <div className="bento-card overflow-hidden">
        <div
          className="relative h-[460px] sm:h-[520px] lg:h-[590px] w-full overflow-hidden bg-[#E4BFA6] select-none"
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
          {!webglFailed && showPins && !walkMode && (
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
                        ? 'bg-[var(--accent)] text-white border-white/80 z-20'
                        : 'bg-[#141418]/88 text-white border-white/25 hover:bg-[var(--accent)] z-10'
                    }`}
                  >
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span>{lm.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Solid HUD chips for active mini-games / Walk Mode (zero backdrop-blur over WebGL) */}
          {!webglFailed && walkMode && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141418]/92 text-white text-[11.5px] font-medium border border-white/20 shadow-[0_8px_22px_rgba(0,0,0,0.4)] whitespace-nowrap">
              <Footprints className="w-3.5 h-3.5 text-[#ffd166]" />
              <span>WASD / Arrows to walk · Drag to look · Esc to exit</span>
            </div>
          )}

          {!webglFailed && propHuntActive && (
            <div className="absolute top-3 left-3 z-20 flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#141418]/92 text-white text-xs font-semibold border border-[#ffd166]/60 shadow-[0_8px_22px_rgba(0,0,0,0.4)]">
              <Search className="w-3.5 h-3.5 text-[#ffd166]" />
              <span>
                Found {foundCount} / {HUNT_PROP_SPECS.length}
              </span>
              <span className="font-mono text-[#ffd166]">{formatTimer(huntElapsed)}</span>
              {foundCount === HUNT_PROP_SPECS.length && (
                <button
                  type="button"
                  onClick={handleReplayPropHunt}
                  className="ml-1 px-2 py-0.5 rounded-full bg-[#ffd166] text-[#141418] text-[10.5px] font-bold cursor-pointer"
                >
                  Replay
                </button>
              )}
            </div>
          )}

          {!webglFailed && trapikoActive && (
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#141418]/92 text-white text-xs font-semibold border border-white/20 shadow-[0_8px_22px_rgba(0,0,0,0.4)]">
              <button
                type="button"
                onClick={() =>
                  setTrapikoStop((prev) => {
                    const next = !prev;
                    audioRef.current?.playSignalToggle(next);
                    return next;
                  })
                }
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                  trapikoStop ? 'bg-[#ef4444] text-white' : 'bg-[#22c55e] text-[#052e16]'
                }`}
              >
                {trapikoStop ? 'HOLD' : 'GO'}
              </button>
              <span className="font-mono text-[11px] text-white/90">Cleared: {clearedCount}</span>
              <span className="hidden sm:inline text-[10.5px] text-white/60">Space</span>
            </div>
          )}

          {/* Active Landmark Dev-Note Card */}
          {!webglFailed && activeLandmark && !walkMode && (
            <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[350px] z-20 p-4 rounded-[16px] bg-[var(--paper)] border border-[var(--line-strong)] shadow-[0_20px_42px_-16px_rgba(0,0,0,0.45)] space-y-1.5">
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
              <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-[#141418]/85 text-white text-[10.5px] font-mono uppercase tracking-wider pointer-events-none">
                Wireframe
              </span>
              <span className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-[#141418]/85 text-white text-[10.5px] font-mono uppercase tracking-wider pointer-events-none">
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

        {/* Viewport controls below canvas (two compact clean rows) */}
        {!webglFailed && (
          <div className="bg-[var(--paper)] border-t border-[var(--line)] divide-y divide-[var(--line)]">
            {/* Row 1: Shade / Time / Weather */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div className="flex flex-wrap items-center gap-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--muted)] mr-0.5">
                    Shade
                  </span>
                  {(['lit', 'clay', 'wireframe', 'compare'] as ShadingMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setShading(mode);
                        audioRef.current?.playClick(600);
                      }}
                      aria-pressed={shading === mode}
                      className={`min-h-[32px] px-2.5 py-1 rounded-full text-xs font-medium capitalize border transition-colors cursor-pointer ${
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
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--muted)] mr-0.5">
                    Time
                  </span>
                  {(['day', 'sunset', 'night'] as TimeMode[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setTimeMode(t);
                        audioRef.current?.playClick(t === 'night' ? 440 : t === 'sunset' ? 540 : 660);
                      }}
                      aria-pressed={timeMode === t}
                      className={`min-h-[32px] px-2.5 py-1 rounded-full text-xs font-medium capitalize border transition-colors cursor-pointer ${
                        timeMode === t
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                          : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--navy)]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--muted)] mr-0.5">
                    Weather
                  </span>
                  {(
                    [
                      { id: 'clear', label: 'Clear', icon: Sun },
                      { id: 'rain', label: 'Rain', icon: CloudRain },
                      { id: 'haze', label: 'Haze', icon: Wind },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setWeather(id);
                        audioRef.current?.playClick(id === 'rain' ? 480 : 620);
                      }}
                      aria-pressed={weather === id}
                      className={`min-h-[32px] px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 border transition-colors cursor-pointer ${
                        weather === id
                          ? 'bg-[var(--navy)] text-[var(--cream)] border-[var(--navy)]'
                          : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--navy)]'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: Modes & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setWalkMode((w) => !w);
                    audioRef.current?.playClick(640);
                  }}
                  aria-pressed={walkMode}
                  className={`min-h-[32px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    walkMode
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--cream)] text-[var(--navy)] border-[var(--line)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <Footprints className="w-3.5 h-3.5" />
                  <span>{walkMode ? 'Exit Walk' : 'Walk'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleTogglePropHunt}
                  aria-pressed={propHuntActive}
                  className={`min-h-[32px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    propHuntActive
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--cream)] text-[var(--navy)] border-[var(--line)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Prop Hunt</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleTrapiko}
                  aria-pressed={trapikoActive}
                  className={`min-h-[32px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    trapikoActive
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--cream)] text-[var(--navy)] border-[var(--line)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <TrafficCone className="w-3.5 h-3.5" />
                  <span>Trapiko</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowLayersPanel((s) => !s);
                    audioRef.current?.playClick(560);
                  }}
                  aria-expanded={showLayersPanel}
                  className={`min-h-[32px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    showLayersPanel || explode > 0
                      ? 'bg-[var(--navy)] text-[var(--cream)] border-[var(--navy)]'
                      : 'bg-[var(--cream)] text-[var(--navy)] border-[var(--line)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Layers</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleSound}
                  aria-pressed={soundOn}
                  title={soundOn ? 'Mute ambient sound & SFX' : 'Enable ambient sound & SFX'}
                  className={`min-h-[32px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    soundOn
                      ? 'bg-[var(--accent)]/12 text-[var(--accent-ink)] border-[var(--accent)]/40'
                      : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--navy)]'
                  }`}
                >
                  {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{soundOn ? 'Sound On' : 'Sound'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowPins((p) => {
                      if (p) setActiveLandmark(null);
                      return !p;
                    });
                    audioRef.current?.playClick(580);
                  }}
                  aria-pressed={showPins}
                  title="Toggle landmark dev pins"
                  className={`min-h-[32px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-medium border transition-colors cursor-pointer ${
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
                  onClick={() => {
                    setAutoOrbit((o) => !o);
                    audioRef.current?.playClick(560);
                  }}
                  aria-pressed={autoOrbit}
                  title="Toggle auto-orbit camera"
                  className={`min-h-[32px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-medium border transition-colors cursor-pointer ${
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
                  onClick={() => {
                    setPlaying((p) => !p);
                    audioRef.current?.playClick(520);
                  }}
                  aria-label={playing ? 'Pause traffic' : 'Resume traffic'}
                  className="min-h-[32px] px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-xs font-medium bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => captureRef.current?.()}
                  aria-label="Save screenshot as PNG"
                  title="Save PNG snapshot"
                  className="min-h-[32px] w-[32px] rounded-full inline-flex items-center justify-center bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset diorama camera and lighting"
                  title="Reset view"
                  className="min-h-[32px] w-[32px] rounded-full inline-flex items-center justify-center bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] hover:border-[var(--line-strong)] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Collapsible Exploded View & Layer Toggle Drawer (below canvas, solid surface) */}
            {showLayersPanel && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-3.5 bg-[var(--cream)]/70">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--muted)] mr-1">
                    Visible:
                  </span>
                  {(
                    [
                      { key: 'terrain', label: 'Terrain' },
                      { key: 'buildings', label: 'Buildings' },
                      { key: 'vehicles', label: 'Vehicles' },
                      { key: 'poles', label: 'Poles & Wires' },
                      { key: 'props', label: 'Props' },
                    ] as { key: LayerKey; label: string }[]
                  ).map(({ key, label }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleLayer(key)}
                      aria-pressed={layers[key]}
                      className={`min-h-[30px] px-2.5 py-0.5 rounded-full text-[11.5px] font-medium border transition-colors cursor-pointer ${
                        layers[key]
                          ? 'bg-[var(--navy)] text-[var(--cream)] border-[var(--navy)]'
                          : 'bg-[var(--paper)] text-[var(--muted)] border-[var(--line)] line-through opacity-75'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <label
                    htmlFor="barlin-explode-slider"
                    className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--muted)] whitespace-nowrap"
                  >
                    Explode {Math.round(explode * 100)}%
                  </label>
                  <input
                    id="barlin-explode-slider"
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={explode}
                    onChange={(e) => setExplode(parseFloat(e.target.value))}
                    className="w-32 sm:w-40 accent-[var(--accent)] cursor-pointer"
                  />
                  {(explode > 0 || Object.values(layers).some((v) => !v)) && (
                    <button
                      type="button"
                      onClick={() => {
                        setLayers(DEFAULT_LAYERS);
                        setExplode(0);
                      }}
                      className="text-[11px] font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
