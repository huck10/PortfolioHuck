import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw } from 'lucide-react';
import { createAfterDraw, detectSoftwareWebGL, prefersReducedMotion } from '../lib/webgl';

type Shade = 'lit' | 'clay' | 'wireframe';

function createTileTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EAE4D8';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#D6CEBF';
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 4; x += 1) {
        if ((x + y) % 2 === 0) ctx.fillRect(x * 64, y * 64, 64, 64);
      }
    }
    ctx.strokeStyle = 'rgba(130, 122, 108, 0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 64, 0);
      ctx.lineTo(i * 64, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * 64);
      ctx.lineTo(size, i * 64);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.5);
  tex.anisotropy = maxAniso;
  return tex;
}

export function GetIcedDiorama3D({ onToast }: { onToast?: (msg: string) => void }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [shade, setShade] = useState<Shade>('lit');
  const [webglFailed, setWebglFailed] = useState(false);
  const applyShadeRef = useRef<((s: Shade) => void) | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);
  const jumpCubeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    applyShadeRef.current?.(shade);
  }, [shade]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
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
    renderer.setClearColor(0xdbeaf4, 1);

    const canvas = renderer.domElement;
    canvas.className = 'w-full h-full block cursor-grab active:cursor-grabbing';
    canvas.setAttribute('aria-label', 'Interactive 3D Get Iced kitchen obstacle course diorama');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeaf4);
    scene.fog = new THREE.Fog(0xdbeaf4, 24, 52);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
    camera.position.set(11.5, 7.6, 11.8);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 6;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 1.1, 0);
    controls.update();

    resetCamRef.current = () => {
      camera.position.set(11.5, 7.6, 11.8);
      controls.target.set(0, 1.1, 0);
      controls.update();
    };

    const hemi = new THREE.HemisphereLight(0xf8fcff, 0xa8b5c4, 1.05);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff5e4, 2.0);
    key.position.set(8, 13, 9);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -9;
    key.shadow.camera.right = 9;
    key.shadow.camera.top = 9;
    key.shadow.camera.bottom = -9;
    key.shadow.bias = -0.0005;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x7cc8ff, 0.7);
    rim.position.set(-8, 5, -7);
    scene.add(rim);

    const geos: THREE.BufferGeometry[] = [];
    const mats: { mat: THREE.MeshStandardMaterial; lit: number }[] = [];
    const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
      geos.push(g);
      return g;
    };
    const mkMat = (color: number, roughness = 0.78, metalness = 0.06) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      mats.push({ mat: m, lit: color });
      return m;
    };

    const tileTex = createTileTexture(renderer.capabilities.getMaxAnisotropy());
    const backsplashMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.72, metalness: 0.04 });

    const woodCounter = mkMat(0xc59a6a, 0.76, 0.02);
    const cabinetTeal = mkMat(0x4c7c88, 0.82, 0.04);
    const steelMat = mkMat(0xb8c2cc, 0.25, 0.82);
    const fridgeWhite = mkMat(0xedf4f8, 0.35, 0.14);
    const stoveDark = mkMat(0x2a2f36, 0.48, 0.4);
    const burnerGlow = mkMat(0xea5b32, 0.4, 0.1);
    burnerGlow.emissive.setHex(0xff4d1f);
    burnerGlow.emissiveIntensity = 0.9;
    const redAccent = mkMat(0xd9483b, 0.48, 0.1);
    const butterMat = mkMat(0xf0cd59, 0.6, 0.02);
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: 0xa4ecff,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.84,
      clearcoat: 1.0,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.18,
    });

    // Kitchen counter slab & backsplash
    const base = new THREE.Mesh(trackG(new THREE.BoxGeometry(12.4, 2.2, 5.4)), cabinetTeal);
    base.position.set(0, -1.1, 0);
    base.receiveShadow = true;
    scene.add(base);

    const counter = new THREE.Mesh(trackG(new THREE.BoxGeometry(12.8, 0.28, 5.8)), woodCounter);
    counter.position.set(0, 0.14, 0);
    counter.receiveShadow = true;
    counter.castShadow = true;
    scene.add(counter);

    const wall = new THREE.Mesh(trackG(new THREE.BoxGeometry(12.8, 4.2, 0.35)), backsplashMat);
    wall.position.set(0, 2.24, -2.72);
    wall.receiveShadow = true;
    scene.add(wall);

    // Obstacle 1: Cutting board & butter ramp
    const board = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.1, 0.14, 1.8)), woodCounter);
    board.position.set(-3.4, 0.35, 0.2);
    board.castShadow = true;
    scene.add(board);

    const butter = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.9, 0.42, 0.6)), butterMat);
    butter.position.set(-3.2, 0.62, 0.1);
    butter.rotation.y = 0.22;
    butter.castShadow = true;
    scene.add(butter);

    // Obstacle 2: Hot stove burner hazard!
    const stove = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.4, 0.22, 2.4)), stoveDark);
    stove.position.set(-0.6, 0.38, 0.1);
    stove.castShadow = true;
    scene.add(stove);

    for (const [bx, bz] of [[-1.15, -0.45], [-0.05, 0.65]]) {
      const coil = new THREE.Mesh(trackG(new THREE.TorusGeometry(0.36, 0.05, 8, 22)), burnerGlow);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(bx, 0.51, bz);
      scene.add(coil);
    }

    // Obstacle 3: Chrome Toaster + Pop-up Toast
    const toasterGroup = new THREE.Group();
    toasterGroup.position.set(2.05, 0.28, -0.3);
    const tBody = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.4, 1.15, 1.0)), steelMat);
    tBody.position.y = 0.575;
    tBody.castShadow = true;
    toasterGroup.add(tBody);
    const toast = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.86, 0.65, 0.16)), woodCounter);
    toast.position.set(0, 1.25, 0);
    toasterGroup.add(toast);
    scene.add(toasterGroup);

    // Obstacle 4: Red Mug
    const mug = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.42, 0.38, 0.86, 16)), redAccent);
    mug.position.set(1.65, 0.71, 1.45);
    mug.castShadow = true;
    scene.add(mug);

    // Goal: Mini Glowing Fridge
    const fridge = new THREE.Group();
    fridge.position.set(4.85, 0.28, -0.35);
    const fBody = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.1, 3.3, 1.85)), fridgeWhite);
    fBody.position.y = 1.65;
    fBody.castShadow = true;
    fridge.add(fBody);
    const fInterior = new THREE.Mesh(trackG(new THREE.PlaneGeometry(1.55, 2.55)), iceMat);
    fInterior.rotation.y = -Math.PI / 2;
    fInterior.position.set(-1.06, 1.75, 0);
    fridge.add(fInterior);
    const fHandle = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.08, 0.9, 0.08)), steelMat);
    fHandle.position.set(-1.12, 1.7, 0.65);
    fridge.add(fHandle);
    scene.add(fridge);

    // Animated Hero Ice Cube Character (click to jump!)
    const cubeGroup = new THREE.Group();
    cubeGroup.position.set(-4.8, 0.72, 0.5);
    const cubeBody = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.88, 0.88, 0.88)), iceMat);
    cubeBody.castShadow = true;
    cubeGroup.add(cubeBody);
    const eyeGeo = trackG(new THREE.SphereGeometry(0.085, 8, 8));
    for (const ez of [-0.2, 0.2]) {
      const eye = new THREE.Mesh(eyeGeo, stoveDark);
      eye.position.set(0.45, 0.12, ez);
      cubeGroup.add(eye);
    }
    scene.add(cubeGroup);

    // Floating puddle trail under cube
    const puddle = new THREE.Mesh(
      trackG(new THREE.CircleGeometry(0.55, 16)),
      iceMat
    );
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(-4.8, 0.30, 0.5);
    scene.add(puddle);

    let jumpTime = 0;
    jumpCubeRef.current = () => {
      jumpTime = 0.65;
      onToast?.('Ice cube jumped! Watch out for the hot stove burners.');
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerUp = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / Math.max(r.height, 1)) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.intersectObject(cubeBody, false).length > 0) {
        jumpCubeRef.current?.();
      }
    };
    canvas.addEventListener('pointerup', onPointerUp, { passive: true });

    applyShadeRef.current = (s: Shade) => {
      const isWire = s === 'wireframe';
      const isClay = s === 'clay';
      for (const e of mats) {
        e.mat.wireframe = isWire;
        e.mat.color.setHex(isClay ? 0xc8c6c2 : e.lit);
      }
      iceMat.wireframe = isWire;
      backsplashMat.wireframe = isWire;
      backsplashMat.map = isClay ? null : tileTex;
      backsplashMat.color.setHex(isClay ? 0xbebcb7 : 0xffffff);
      backsplashMat.needsUpdate = true;
    };

    const updateSize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });

    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    let tAccum = 0;
    let last = performance.now();
    const afterDraw = createAfterDraw(renderer.getContext(), (id) => {
      timerId = id;
    });

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduced) tAccum += dt;

      // Smooth idle hop & slide along course
      const courseX = -4.6 + (Math.sin(tAccum * 0.45) * 0.5 + 0.5) * 7.6;
      const idleBob = Math.abs(Math.sin(tAccum * 3.1)) * 0.22;
      let jumpArc = 0;
      if (jumpTime > 0) {
        jumpTime = Math.max(0, jumpTime - dt);
        const p = 1 - jumpTime / 0.65;
        jumpArc = Math.sin(p * Math.PI) * 1.45;
      }
      cubeGroup.position.set(courseX, 0.72 + idleBob + jumpArc, 0.55);
      cubeGroup.rotation.z = Math.sin(tAccum * 3.1) * 0.09;
      puddle.position.x = courseX;
      puddle.scale.setScalar(1 - Math.min(0.4, (idleBob + jumpArc) * 0.22));
      toast.position.y = 1.2 + Math.max(0, Math.sin(tAccum * 1.5)) * 0.55;

      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (!isSoftwareGl) renderer.compile(scene, camera);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      window.removeEventListener('resize', updateSize);
      canvas.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      tileTex.dispose();
      backsplashMat.dispose();
      iceMat.dispose();
      envTex.dispose();
      for (const m of mats) m.mat.dispose();
      for (const g of geos) g.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) container.removeChild(canvas);
    };
  }, [onToast]);

  return (
    <div className="bento-card overflow-hidden">
      <div className="relative h-[460px] sm:h-[520px] lg:h-[590px] w-full bg-[#DBEAF4] overflow-hidden">
        <div ref={mountRef} className="w-full h-full" />
        <div className="absolute top-3 left-3 px-3 py-1.5 rounded-[12px] bg-[var(--paper)] border border-[var(--line)] text-xs text-[var(--navy)] font-medium pointer-events-none">
          Click the ice cube to hop · Reach the glowing fridge
        </div>
        {webglFailed && (
          <div className="absolute inset-0 grid place-items-center bg-[var(--paper)] text-[var(--muted)] text-sm">
            WebGL unavailable in this browser.
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[var(--paper)] border-t border-[var(--line)]">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)] mr-1">
            Shade
          </span>
          {(['lit', 'clay', 'wireframe'] as Shade[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setShade(m)}
              className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium capitalize border cursor-pointer transition-colors ${
                shade === m
                  ? 'bg-[var(--navy)] text-[var(--cream)] border-[var(--navy)]'
                  : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--navy)]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => jumpCubeRef.current?.()}
            className="min-h-[34px] px-3.5 py-1 rounded-full text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            Jump Cube
          </button>
          <button
            type="button"
            onClick={() => resetCamRef.current?.()}
            aria-label="Reset camera"
            className="min-h-[34px] w-[34px] rounded-full grid place-items-center bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
